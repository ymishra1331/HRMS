import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { EmployeeModule } from './employee/employee.module';
import { LeaveModule } from './leave/leave.module';
import { HolidayModule } from './holiday/holiday.module';
import { AttendanceModule } from './attendance/attendance.module';
import { DocumentService } from './document/document.service';
import { DocumentController } from './document/document.controller';
import { DocumentModule } from './document/document.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { NotificationModule } from './notifications/notification.module';
import { StatsModule } from './stats/stats.module';
import { EmailModule } from './auth/email.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UserModule,
    EmployeeModule,
    LeaveModule,
    HolidayModule,
    AttendanceModule,
    DocumentModule,
    DashboardModule,
    NotificationModule,
    StatsModule,
    EmailModule,
  ],
  controllers: [DocumentController],
  providers: [DocumentService],
})
export class AppModule {}
