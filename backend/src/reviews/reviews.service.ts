import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto';
import { Review, UserRole, BookingStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReviewsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async create(createReviewDto: CreateReviewDto, userId: string): Promise<Review> {
    const { listingId, bookingId, rating, comment } = createReviewDto;

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { listing: { include: { owner: true } } },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID "${bookingId}" not found.`);
    }
    if (booking.userId !== userId) {
      throw new ForbiddenException('You can only review your own bookings.');
    }
    if (booking.status !== BookingStatus.COMPLETED) {
      throw new ForbiddenException('You can only review completed bookings.');
    }
    if (booking.listingId !== listingId) {
      throw new ConflictException('Listing ID in review does not match the booking\'s listing.');
    }

    const existingReviewForBooking = await this.prisma.review.findUnique({
      where: { bookingId },
    });
    if (existingReviewForBooking) {
      throw new ConflictException('You have already reviewed this booking.');
    }

    const newReview = await this.prisma.review.create({
      data: {
        rating,
        comment,
        listing: { connect: { id: booking.listingId } },
        user: { connect: { id: userId } },
        booking: { connect: { id: bookingId } },
      },
    });

    await this.updateListingReviewStats(booking.listingId);

    if (newReview && booking.listing.ownerId && booking.listing.ownerId !== userId) {
      await this.notificationsService.triggerNewReviewNotification(newReview);
    }
    return newReview;
  }

  private async updateListingReviewStats(listingId: string): Promise<void> {
    console.log(`Updating review stats for listing: ${listingId}`);
    const reviews = await this.prisma.review.findMany({
      where: { listingId },
      select: { rating: true },
    });

    const reviewCount = reviews.length;
    const averageRating = reviewCount > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
      : 0;

    const finalAverageRating = parseFloat(averageRating.toFixed(2));

    console.log(`Calculated reviewCount: ${reviewCount}, averageRating: ${averageRating}, finalAverageRating: ${finalAverageRating}`);

    try {
        await this.prisma.listing.update({
          where: { id: listingId },
          data: {
            averageRating: finalAverageRating,
            reviewCount,
          },
        });
        console.log(`Successfully updated review stats for listing: ${listingId}`);
    } catch (error) {
        console.error(`Failed to update review stats for listing ${listingId}:`, error);
        throw error;
    }
  }

  async findAllForListing(listingId: string): Promise<Review[]> {
    return this.prisma.review.findMany({
      where: { listingId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<Review | null> {
    const review = await this.prisma.review.findUnique({
        where: { id },
        include: { user: { select: { id: true, name: true } }, listing: {select: {id: true, title: true}} }
    });
    if (!review) {
        throw new NotFoundException(`Review with ID "${id}" not found`);
    }
    return review;
  }

  async update(id: string, updateReviewDto: UpdateReviewDto, userId: string): Promise<Review> {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException(`Review with ID "${id}" not found.`);
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('You can only update your own reviews.');
    }

    const updatedReview = await this.prisma.review.update({
      where: { id },
      data: updateReviewDto,
    });

    if (updateReviewDto.rating !== undefined && updateReviewDto.rating !== review.rating) {
      await this.updateListingReviewStats(review.listingId);
    }

    return updatedReview;
  }

  async remove(id: string, userId: string, userRole: UserRole): Promise<Review> {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException(`Review with ID "${id}" not found.`);
    }

    if (review.userId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to delete this review.');
    }

    const deletedReview = await this.prisma.review.delete({ where: { id } });

    await this.updateListingReviewStats(review.listingId);

    return deletedReview;
  }
}