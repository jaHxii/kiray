import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Notification, NotificationType, User, Booking, Listing } from '@prisma/client';
import { NotificationsGateway } from './notifications.gateway';

export interface CreateNotificationDto {
  userId: string;
  type: NotificationType;
  message: string;
  relatedEntityId?: string;
  senderId?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsGateway))
    private notificationsGateway: NotificationsGateway,
  ) {}

  private async createNotification(data: CreateNotificationDto): Promise<Notification> {
    const notification = await this.prisma.notification.create({
      data,
      include: {
        user: { select: { id: true, name: true } },
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    this.notificationsGateway.sendNotificationToUser(notification.userId, notification);
    return notification;
  }

  async getUserNotifications(userId: string, unreadOnly: boolean = false): Promise<Notification[]> {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly && { readAt: null }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
  }

  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    const notification = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification not found for this user.`);
    }

    if (notification.readAt) {
      return notification;
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string): Promise<{ count: number }> {
    const result = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return result;
  }

  async triggerNewBookingNotification(booking: Booking & { listing: Listing; user: User }) {
    if (booking.ownerId === booking.userId) return; // User booked own listing

    await this.createNotification({
      userId: booking.ownerId,
      type: NotificationType.NEW_BOOKING,
      message: `${booking.user.name} sent a booking request for your listing: "${booking.listing.title}".`,
      relatedEntityId: booking.id,
      senderId: booking.userId,
    });
  }

  async triggerBookingConfirmedNotification(booking: Booking & { listing: Listing }) {
    await this.createNotification({
      userId: booking.userId,
      type: NotificationType.BOOKING_STATUS_CHANGED,
      message: `Your booking for "${booking.listing.title}" was confirmed!`,
      relatedEntityId: booking.id,
      senderId: booking.ownerId,
    });
  }

  async triggerBookingRejectedNotification(booking: Booking & { listing: Listing }) {
    await this.createNotification({
      userId: booking.userId,
      type: NotificationType.BOOKING_STATUS_CHANGED,
      message: `Your booking for "${booking.listing.title}" was declined.`,
      relatedEntityId: booking.id,
      senderId: booking.ownerId,
    });
  }

  async triggerBookingCancelledByUserNotification(booking: Booking & { listing: Listing; user: User }) {
    if (booking.ownerId === booking.userId) return;

    await this.createNotification({
      userId: booking.ownerId,
      type: NotificationType.BOOKING_CANCELLED,
      message: `${booking.user.name} cancelled their booking for "${booking.listing.title}".`,
      relatedEntityId: booking.id,
      senderId: booking.userId,
    });
  }

  async triggerBookingCompletedNotification(booking: Booking & { listing: Listing }) {
     await this.createNotification({
        userId: booking.ownerId,
        type: NotificationType.BOOKING_COMPLETED,
        message: `The booking for "${booking.listing.title}" is now complete.`,
        relatedEntityId: booking.id,
     });
  }

  async triggerNewReviewNotification(review: any) {
    const listing = await this.prisma.listing.findUnique({ 
        where: { id: review.listingId },
        include: { owner: true } 
    });
    if (listing && listing.ownerId !== review.userId) { // Don't notify if owner reviewed their own listing
        await this.createNotification({
            userId: listing.ownerId,
            type: NotificationType.NEW_REVIEW,
            message: `Your listing "${listing.title}" received a new review. Rating: ${review.rating}/5`,
            relatedEntityId: review.id,
            senderId: review.userId,
        });
    }
  }

  async triggerNewMessageNotification(message: any) {
    await this.createNotification({
        userId: message.receiverId,
        type: NotificationType.NEW_MESSAGE,
        message: `You have a new message from ${message.sender?.name || 'a user'}.`,
        relatedEntityId: message.id,
        senderId: message.senderId,
    });
  }
}