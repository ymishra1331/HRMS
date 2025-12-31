import { IsInt, Min } from 'class-validator';

export class CheckoutAttendanceDto {
  @IsInt()
  @Min(0)
  workedSeconds: number;
}