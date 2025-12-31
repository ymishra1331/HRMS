import { Module } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AttendanceCron } from './attendance.cron';
import { LeaveModule } from 'src/leave/leave.module';

@Module({
  imports: [PrismaModule, LeaveModule],
  controllers: [AttendanceController],
  providers: [AttendanceService, AttendanceCron],
  exports: [AttendanceService, AttendanceCron],
})
export class AttendanceModule {}
