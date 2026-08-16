import { IsNotEmpty, IsDateString, IsArray, ArrayMinSize } from 'class-validator';

export class BlockDateDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsDateString({}, { each: true })
  @IsNotEmpty({ each: true })
  dates: string[];
}
