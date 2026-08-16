import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChapaService } from 'chapa-nestjs';
import { CreatePaymentDto } from './dto';

@Injectable()
export class PaymentService {
  constructor(
    private prisma: PrismaService,
    private chapaService: ChapaService,
  ) {}

  async initiatePayment(createPaymentDto: CreatePaymentDto, userId: string) {
    console.log('FRONTEND_URL:', process.env.FRONTEND_URL);
    const { bookingId } = createPaymentDto;

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        listing: true,
        owner: true,
        user: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Booking must be confirmed before payment.');
    }

    if (booking.userId !== userId) {
      throw new BadRequestException('You are not authorized to pay for this booking.');
    }

    const existingPayment = await this.prisma.payment.findFirst({
      where: { bookingId },
    });

    if (existingPayment) {
      throw new BadRequestException('A payment process has already been started for this booking.');
    }

    const totalAmount = booking.totalPrice;
    const platformFee = totalAmount * 0.05; // 5% platform fee
    const ownerEarning = totalAmount * 0.95; // 95% for owner

    const txRef = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const payment = await this.prisma.payment.create({
      data: {
        bookingId,
        listingId: booking.listingId,
        ownerId: booking.ownerId,
        renterId: booking.userId,
        amount: totalAmount,
        platformFee,
        ownerEarning,
        status: 'PENDING',
        chapaTxRef: txRef,
      },
    });

    const paymentData = {
      amount: totalAmount.toString(),
      currency: 'ETB', // Ethiopian Birr - change as needed
      email: booking.user.email,
      first_name: booking.user.name.split(' ')[0],
      last_name: booking.user.name.split(' ')[1],
      tx_ref: txRef,
      callback_url: 'https://google.com',
      return_url: 'http://127.0.0.1:5173/',
      customizations: {
        title: `Payment for ${booking.listing.title}`,
        description: `Booking payment for ${booking.listing.title}`,
        logo: 'https://your-logo-url.com/logo.png',
      },
    };

    try {
      const response = await this.chapaService.initialize(paymentData);
      
      return {
        paymentId: payment.id,
        paymentUrl: response.data.checkout_url,
        txRef: txRef,
        amount: totalAmount,
        platformFee,
        ownerEarning,
      };
    } catch (error) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' },
      });
      console.error('Chapa initialization error:', error);
      throw new BadRequestException('Failed to initialize payment with the provider.');
    }
  }

  async handleWebhook(webhookData: any) {
    const { tx_ref, status } = webhookData;

    const payment = await this.prisma.payment.findFirst({
      where: { chapaTxRef: tx_ref },
      include: {
        booking: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const paymentStatus = status === 'success' ? 'SUCCESS' : 'FAILED';
    
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: paymentStatus,
        chapaStatus: status,
      },
    });

    if (paymentStatus === 'SUCCESS') {
      await this.prisma.booking.update({
        where: { id: payment.bookingId },
        data: { status: 'COMPLETED' },
      });

      await this.prisma.notification.create({
        data: {
          userId: payment.ownerId,
          type: 'BOOKING_COMPLETED',
          message: `Payment received for booking ${payment.booking.id}. You earned ${payment.ownerEarning} ETB.`,
          relatedEntityId: payment.bookingId,
        },
      });
    }

    return { success: true };
  }

  async verifyPayment(txRef: string) {
    try {
      const response = await this.chapaService.verify({ tx_ref: txRef });
      return response;
    } catch (error) {
      throw new BadRequestException('Failed to verify payment');
    }
  }

  async getOwnerEarnings(ownerId: string) {
    const earnings = await this.prisma.payment.findMany({
      where: {
        ownerId,
        status: 'SUCCESS',
      },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            imageUrl: true,
          },
        },
        booking: {
          select: {
            id: true,
            startDate: true,
            endDate: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const totalEarnings = earnings.reduce((sum, payment) => sum + payment.ownerEarning, 0);

    return {
      totalEarnings,
      earnings: earnings.map(earning => ({
        id: earning.id,
        amount: earning.ownerEarning,
        listing: earning.listing,
        booking: earning.booking,
        date: earning.createdAt,
      })),
    };
  }

  async getPaymentStatus(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: true,
        listing: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
}
