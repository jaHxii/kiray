import { IsUUID, IsNotEmpty, IsDateString, IsNumber, IsPositive, IsEnum, IsOptional } from 'class-validator';
import { BookingStatus } from '@prisma/client';

export class CreateBookingDto {
  @IsUUID()
  @IsNotEmpty()
  listingId!: string;

  @IsDateString()
  @IsNotEmpty()
  startDate!: string;

  @IsDateString()
  @IsNotEmpty()
  endDate!: string;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  totalPrice?: number; // This will be calculated on the backend; client can send for reference but it's not used for creation

  @IsEnum(BookingStatus)
  @IsOptional()
  status?: BookingStatus;
}