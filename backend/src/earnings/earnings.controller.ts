import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { EarningsService } from './earnings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('earnings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EarningsController {
  constructor(private readonly earningsService: EarningsService) {}

  @Get('summary')
  @Roles(UserRole.OWNER)
  async getEarningsSummary(@Req() req: any) {
    return this.earningsService.getEarningsSummary(req.user.id);
  }

  @Get('recent-transactions')
  @Roles(UserRole.OWNER)
  async getRecentTransactions(@Req() req: any) {
    return this.earningsService.getRecentTransactions(req.user.id);
  }
}
