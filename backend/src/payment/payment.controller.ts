import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('payment')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('initiate')
  @Roles(UserRole.RENTER)
  async initiatePayment(@Body() createPaymentDto: CreatePaymentDto, @Request() req) {
    return this.paymentService.initiatePayment(createPaymentDto, req.user.id);
  }

  @Post('webhook')
  async handleWebhook(@Body() webhookData: any) {
    return this.paymentService.handleWebhook(webhookData);
  }

  @Get('verify/:txRef')
  async verifyPayment(@Param('txRef') txRef: string) {
    return this.paymentService.verifyPayment(txRef);
  }

  @Get('status/:paymentId')
  async getPaymentStatus(@Param('paymentId') paymentId: string) {
    return this.paymentService.getPaymentStatus(paymentId);
  }

  @Get('earnings')
  @Roles(UserRole.OWNER)
  async getOwnerEarnings(@Request() req) {
    return this.paymentService.getOwnerEarnings(req.user.id);
  }
}
