import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query, ParseUUIDPipe, HttpCode, HttpStatus, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ListingsService } from './listings.service';
import { CreateListingDto, UpdateListingDto, BlockDateDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  @UseInterceptors(FilesInterceptor('imageFiles', 10))
  create(
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Body() createListingDto: CreateListingDto, 
    @Req() req: any
  ) {
    return this.listingsService.create(createListingDto, req.user.id, files);
  }

  @Get()
  findAll(@Query() queryParams: any) {
    return this.listingsService.findAll(queryParams);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.listingsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FilesInterceptor('imageFiles', 10))
  update(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() updateListingDto: UpdateListingDto, 
    @Req() req: any,
    @UploadedFiles() files?: Array<Express.Multer.File>
  ) {
    return this.listingsService.update(id, updateListingDto, req.user.id, req.user.role, files);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.listingsService.remove(id, req.user.id, req.user.role);
  }

  @Get(':id/availability')
  checkAvailability(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.listingsService.checkAvailability(id, new Date(startDate), new Date(endDate));
  }

  @Get(':id/bookings/summary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async getBookingSummary(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    const bookingSummaries = await this.listingsService.getBookingSummary(id, req.user.id, req.user.role);
    return { data: bookingSummaries };
  }

  @Post(':id/block-dates')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async blockDates(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() blockDateDto: BlockDateDto,
    @Req() req: any,
  ) {
    return this.listingsService.blockDates(id, blockDateDto, req.user.id, req.user.role);
  }

  @Get(':id/blocked-dates')
  @UseGuards(JwtAuthGuard)
  async getBlockedDates(@Param('id', ParseUUIDPipe) id: string) {
    const blockedDates = await this.listingsService.getBlockedDates(id);
    return { data: blockedDates };
  }
}