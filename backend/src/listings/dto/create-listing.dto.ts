import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ListingType } from '@prisma/client';

export class CreateListingDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  price!: number;

  @IsString()
  @IsNotEmpty()
  locationId!: string;

  @IsEnum(ListingType)
  @IsNotEmpty()
  type!: ListingType;

  @IsString()
  @IsNotEmpty()
  @IsIn(['houses', 'vehicles', 'electronics', 'tools', 'fashion', 'others'])
  displayCategory!: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cleaningFee?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  serviceFee?: number;

  @IsString()
  @IsOptional()
  features?: string;

  @IsString()
  @IsOptional()
  buildingId?: string;

  @IsString()
  @IsOptional()
  roomId?: string;




}