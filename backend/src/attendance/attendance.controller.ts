import {
  Controller,
  Req,
  Get,
  Patch,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { CheckoutAttendanceDto } from './dto/checkout-attendance.dto';

@ApiTags('attendance')
@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @ApiBearerAuth()
  @Roles('EMPLOYEE')
  @Post('checkin')
  checkIn(@Req() req) {
    return this.attendanceService.checkIn(req.user.userId);
  }

  @ApiBearerAuth()
  @Roles('EMPLOYEE')
  @Patch('checkout')
  checkOut(
    @Req() req,
    @Body() dto: CheckoutAttendanceDto
  ) {
    return this.attendanceService.checkOut(
      req.user.userId,
      dto
    );
  }


  @ApiBearerAuth()
  @Roles('EMPLOYEE')
  @Get('me')
  getMyAttendance(@Req() req) {
    return this.attendanceService.getMyAttendance(req.user.userId);
  }

  @ApiBearerAuth()
  @Roles('HR', 'ADMIN')
  @Get()
  getAllAttendance() {
    return this.attendanceService.getAllAttendance();
  }

  @ApiBearerAuth()
  @Roles('HR', 'ADMIN')
  @Patch(':id')
  updateAttendance(@Param('id') id: string, @Body() dto: UpdateAttendanceDto) {
    return this.attendanceService.updateAttendance(id, dto);
  }
}
