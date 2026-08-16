import { IsUUID, IsNotEmpty, IsInt, Min, Max, IsString, IsOptional } from 'class-validator';

export class CreateReviewDto {
  @IsUUID()
  @IsNotEmpty()
  listingId!: string;

  @IsUUID()
  @IsNotEmpty()
  bookingId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  rating!: number;

  @IsString()
  @IsOptional()
  comment?: string;
}