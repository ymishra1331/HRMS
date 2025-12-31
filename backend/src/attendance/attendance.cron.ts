import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from 'src/prisma/prisma.service';
import { AttendanceStatus } from '@prisma/client';
import { LeaveService } from 'src/leave/leave.service';

@Injectable()
export class AttendanceCron {
  constructor(
    private prisma: PrismaService,
    private leaveService: LeaveService,
  ) {}

  @Cron('50 14 * * *')
  async finalizeAttendanceForToday() {
    const today = this.getTodayDate();
    const tomorrow = this.getTomorrowDate();

    const isHoliday = await this.prisma.holiday.findFirst({
      where: { date: today },
    });

    if (isHoliday) {
      console.log('Holiday today. Skipping attendance cron.');
      return;
    }

    const day = today.getDay();
    if (day === 0 || day === 6) {
      console.log('Weekend. Skipping attendance cron.');
      return;
    }

    const employees = await this.prisma.employee.findMany({
      select: { id: true },
    });

    for (const emp of employees) {
      const existingAttendance = await this.prisma.attendance.findFirst({
        where: {
          employeeId: emp.id,
          checkInAt: { gte: today, lt: tomorrow },
        },
      });

      if (existingAttendance) continue;

      const onLeave = await this.leaveService.isOnLeave(emp.id, today);

      await this.prisma.attendance.create({
        data: {
          employeeId: emp.id,
          checkInAt: today,
          status: onLeave ? AttendanceStatus.ON_LEAVE : AttendanceStatus.ABSENT,
        },
      });
    }

    const openAttendances = await this.prisma.attendance.findMany({
      where: {
        OR: [{ checkOutAt: null }, { checkOutAt: { isSet: false } }],
        NOT: {
          status: {
            in: [AttendanceStatus.ABSENT, AttendanceStatus.ON_LEAVE],
          },
        },
      },
    });

    console.log(
      `[Cron] Found ${openAttendances.length} open attendances to close.`,
    );

    for (const att of openAttendances) {
      const checkOutAt = new Date(att.checkInAt);
      checkOutAt.setHours(checkOutAt.getHours() + 4);
      checkOutAt.setMinutes(checkOutAt.getMinutes() + 30);

      const durationMin = Math.floor(
        (checkOutAt.getTime() - att.checkInAt.getTime()) / (1000 * 60),
      );

      await this.prisma.attendance.update({
        where: { id: att.id },
        data: {
          checkOutAt,
          status: AttendanceStatus.P_NOT_CLOSED,
          durationMin,
        },
      });
    }

    console.log('Attendance cron finished successfully.');
  }

  private getTodayDate(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private getTomorrowDate(): Date {
    const d = this.getTodayDate();
    d.setDate(d.getDate() + 1);
    return d;
  }
}
