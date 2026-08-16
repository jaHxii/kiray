import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto, UpdateBookingDto } from './dto';
import { Booking, BookingStatus, UserRole, Listing, User } from '@prisma/client';

type BookingWithDetails = Booking & {
  listing: Listing;
  user: User;
};
import { ListingsService } from '../listings/listings.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private listingsService: ListingsService,
    private notificationsService: NotificationsService,
  ) {}

  async create(createBookingDto: CreateBookingDto, userId: string): Promise<BookingWithDetails> {
    // totalPrice is now calculated on the backend, so we can ignore it from createBookingDto if sent
    const { listingId, startDate, endDate } = createBookingDto;
    const sDate = new Date(startDate);
    const eDate = new Date(endDate);

    if (eDate <= sDate) {
      throw new ForbiddenException('End date must be after start date.');
    }

    const listing: Listing | null = await this.prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) {
      throw new NotFoundException(`Listing with ID "${listingId}" not found.`);
    }

    const isAvailable = await this.listingsService.checkAvailability(listingId, sDate, eDate);
    if (!isAvailable) {
      throw new ConflictException('The listing is not available for the selected dates.');
    }

    const timeDifference = eDate.getTime() - sDate.getTime();
    const numberOfNights = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));

    if (numberOfNights <= 0) {
      throw new ForbiddenException('End date must result in at least one night stay.');
    }

    const basePrice = numberOfNights * listing.price;
    const cleaningFee = listing.cleaningFee || 0;
    const serviceFee = listing.serviceFee || 0;
    const calculatedTotalPrice = basePrice + cleaningFee + serviceFee;

    const newBooking = await this.prisma.booking.create({
      data: {
        listingId,
        userId,
        ownerId: listing.ownerId,
        startDate: sDate,
        endDate: eDate,
        totalPrice: calculatedTotalPrice,
        status: BookingStatus.PENDING,
      },
      include: { listing: true, user: true },
    });

    if (newBooking && listing.ownerId !== userId) {
      await this.notificationsService.triggerNewBookingNotification(newBooking);
    }
    return newBooking;
  }

  async findAllForUser(userId: string): Promise<Booking[]> {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { listing: { select: { id: true, title: true, type: true, imageUrl: true, images: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllForListing(listingId: string, ownerId: string, userRole: UserRole): Promise<Booking[]> {
    const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) {
      throw new NotFoundException(`Listing with ID "${listingId}" not found.`);
    }
    if (listing.ownerId !== ownerId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to view bookings for this listing.');
    }
    return this.prisma.booking.findMany({
      where: { listingId },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string, userRole: UserRole): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { listing: true, user: true },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID "${id}" not found.`);
    }

    if (booking.userId !== userId && booking.listing.ownerId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to view this booking.');
    }
    return booking;
  }

  async updateStatus(id: string, updateBookingDto: UpdateBookingDto, userId: string, userRole: UserRole): Promise<Booking> {
    const { status } = updateBookingDto;
    if (!status) {
        throw new ForbiddenException('Status is required to update a booking.');
    }

    const booking = await this.prisma.booking.findUnique({ 
        where: { id }, 
        include: { listing: true }
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID "${id}" not found.`);
    }

    if (booking.listing.ownerId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to update this booking status.');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: { status },
      include: { listing: true, user: true },
    });

    if (status === BookingStatus.CONFIRMED) {
      await this.notificationsService.triggerBookingConfirmedNotification(updatedBooking);
    } else if (status === BookingStatus.REJECTED) {
      await this.notificationsService.triggerBookingRejectedNotification(updatedBooking);
    } else if (status === BookingStatus.COMPLETED) {
      await this.notificationsService.triggerBookingCompletedNotification(updatedBooking);
    }

    return updatedBooking;
  }

  async cancelBooking(id: string, userId: string): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException(`Booking with ID "${id}" not found.`);
    }
    if (booking.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings.');
    }
    if (booking.status === BookingStatus.COMPLETED || booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException('Booking is already completed or cancelled.');
    }
    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { listing: true, user: true },
    });

    await this.notificationsService.triggerBookingCancelledByUserNotification(updatedBooking);

    return updatedBooking;
  }

  async findAllBookingsForOwner(ownerId: string): Promise<Booking[]> {
    const ownerListings = await this.prisma.listing.findMany({
      where: { ownerId },
      select: { id: true },
    });

    if (!ownerListings.length) {
      return [];
    }

    const listingIds = ownerListings.map(listing => listing.id);

    const bookings = await this.prisma.booking.findMany({
      where: {
        listingId: {
          in: listingIds,
        },
      },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            type: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return bookings;
  }
}