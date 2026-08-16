import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class EarningsService {
  constructor(private prisma: PrismaService) {}

  async getEarningsSummary(ownerId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const ownerListings = await this.prisma.listing.findMany({
      where: { ownerId },
      select: { id: true },
    });
    const listingIds = ownerListings.map(listing => listing.id);

    if (listingIds.length === 0) {
      return {
        thisMonthEarnings: 0,
        totalLifetimeEarnings: 0,
        pendingClearance: 0,
      };
    }

    const thisMonthBookings = await this.prisma.booking.aggregate({
      _sum: { totalPrice: true },
      where: {
        listingId: { in: listingIds },
        status: BookingStatus.CONFIRMED,
        endDate: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    const lifetimeBookings = await this.prisma.booking.aggregate({
      _sum: { totalPrice: true },
      where: {
        listingId: { in: listingIds },
        status: BookingStatus.CONFIRMED,
        endDate: { lt: now },
      },
    });

    const pendingBookings = await this.prisma.booking.aggregate({
      _sum: { totalPrice: true },
      where: {
        listingId: { in: listingIds },
        status: BookingStatus.CONFIRMED,
        endDate: { gte: now },
      },
    });

    return {
      thisMonthEarnings: thisMonthBookings._sum.totalPrice || 0,
      totalLifetimeEarnings: lifetimeBookings._sum.totalPrice || 0,
      pendingClearance: pendingBookings._sum.totalPrice || 0,
    };
  }

  async getRecentTransactions(ownerId: string, limit: number = 5) {
    const ownerListings = await this.prisma.listing.findMany({
      where: { ownerId },
      select: { id: true },
    });
    const listingIds = ownerListings.map(listing => listing.id);

    if (listingIds.length === 0) {
      return [];
    }

    const recentBookings = await this.prisma.booking.findMany({
      where: {
        listingId: { in: listingIds },
        status: BookingStatus.CONFIRMED,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        listing: { select: { title: true } },
      },
    });

    return recentBookings.map(booking => ({
      id: booking.id,
      date: booking.endDate,
      description: `Booking for ${booking.listing.title}`,
      amount: booking.totalPrice,
      status: booking.status,
    }));
  }
}
