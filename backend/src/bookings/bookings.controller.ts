import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  @Get('/owner/all-bookings')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER)
  findAllBookingsForOwner(@Req() req: any) {
    return this.bookingsService.findAllBookingsForOwner(req.user.id);
  }

  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Body() createBookingDto: CreateBookingDto, @Req() req: any) {
    return this.bookingsService.create(createBookingDto, req.user.id);
  }

  @Get('/my-bookings')
  findMyBookings(@Req() req: any) {
    return this.bookingsService.findAllForUser(req.user.id);
  }

  @Get('/listing/:listingId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  findBookingsForListing(
    @Param('listingId', ParseUUIDPipe) listingId: string,
    @Req() req: any
  ) {
    return this.bookingsService.findAllForListing(listingId, req.user.id, req.user.role);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.bookingsService.findOne(id, req.user.id, req.user.role);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() updateBookingDto: UpdateBookingDto,
    @Req() req: any
  ) {
    return this.bookingsService.updateStatus(id, updateBookingDto, req.user.id, req.user.role);
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  cancelMyBooking(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.bookingsService.cancelBooking(id, req.user.id);
  }
}