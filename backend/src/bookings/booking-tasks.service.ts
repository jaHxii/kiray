import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingTasksService {
  private readonly logger = new Logger(BookingTasksService.name);

  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_HOUR, { name: 'updateBookingStatusesToCompleted' })
  async handleUpdateBookingStatusesToCompleted() {
    this.logger.log('Cron Job: Checking for bookings to mark as COMPLETED...');
    const now = new Date();

    try {
      const result = await this.prisma.booking.updateMany({
        where: {
          status: BookingStatus.CONFIRMED,
          endDate: {
            lt: now,
          },
        },
        data: {
          status: BookingStatus.COMPLETED,
        },
      });

      if (result.count > 0) {
        this.logger.log(`Cron Job: Successfully updated ${result.count} bookings to COMPLETED.`);
      } else {
        this.logger.log('Cron Job: No bookings found needing status update to COMPLETED.');
      }
    } catch (error) {
      this.logger.error('Cron Job: Failed to update booking statuses to COMPLETED', error.stack);
    }
  }
}
