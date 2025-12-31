import { IsNotEmpty, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class CreateHolidayDto {
  @Type(() => Date)
  @IsDate()
  date: Date;

  @IsNotEmpty()
  @IsString()
  name: string;
}
