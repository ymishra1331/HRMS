import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceStatus } from '@prisma/client';
import { CheckoutAttendanceDto } from './dto/checkout-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  private startOfToday(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private async isHoliday(date: Date): Promise<boolean> {
    const holiday = await this.prisma.holiday.findFirst({
      where: { date },
    });
    return !!holiday;
  }



async checkOut(userId: string, dto: CheckoutAttendanceDto) {
  const employee = await this.prisma.employee.findUnique({
    where: { userId },
  });

  if (!employee) {
    throw new BadRequestException('Employee not found');
  }

  const employeeId = employee.id;

  const attendance = await this.prisma.attendance.findFirst({
    where: {
      employeeId,
      checkInAt: { gte: this.startOfToday() },
    },
    orderBy: { checkInAt: 'desc' },
  });

  if (!attendance) {
    throw new BadRequestException('Check-in first');
  }

  const durationMin = Math.floor(dto.workedSeconds / 60);

  return this.prisma.attendance.update({
    where: { id: attendance.id },
    data: {
      checkOutAt: new Date(),
      durationMin,
    },
  });
}


  async getMyAttendance(userId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!employee) {
      throw new BadRequestException('Employee not found');
    }

    return this.prisma.attendance.findMany({
      where: { employeeId: employee.id },
      orderBy: { checkInAt: 'desc' },
      include: {
        employee: {
          select: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            employeeId: true,
            department: true,
          },
        },
      },
    });
  }

  async checkIn(userId: string) {
  const employee = await this.prisma.employee.findUnique({
    where: { userId },
  });

  if (!employee) {
    throw new BadRequestException('Employee not found');
  }

  const employeeId = employee.id;
  const now = new Date();

  if (await this.isHoliday(now)) {
    throw new BadRequestException(
      'Today is a holiday. Attendance is not allowed',
    );
  }

  const existing = await this.prisma.attendance.findFirst({
    where: {
      employeeId,
      checkInAt: { gte: this.startOfToday() },
    },
  });

  if (existing) {
    throw new BadRequestException('Already checked in today');
  }

  /* ⭐⭐⭐ DELETE TODAY'S LEAVE IF IT EXISTS ⭐⭐⭐ */

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const todaysLeave = await this.prisma.leave.findFirst({
    where: {
      employeeId,
      status: 'APPROVED',
      startDate: { lte: endOfToday },
      endDate: { gte: startOfToday },
    },
  });

  if (todaysLeave) {
    await this.prisma.leave.delete({
      where: { id: todaysLeave.id },
    });
  }


  return this.prisma.attendance.create({
    data: {
      employeeId,
      checkInAt: now,
      status: AttendanceStatus.PRESENT,
    },
  });
}


  async getAllAttendance(employeeId?: string, from?: string, to?: string) {
    return this.prisma.attendance.findMany({
      where: {
        ...(employeeId && { employeeId }),
        ...(from && {
          checkInAt: { gte: new Date(from) },
        }),
        ...(to && {
          checkInAt: { lte: new Date(to) },
        }),
      },
      orderBy: { checkInAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            designation: true,
            department: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async updateAttendance(
    attendanceId: string,
    dto: {
      status?: AttendanceStatus;
      checkInAt?: string;
      checkOutAt?: string;
    },
  ) {
    const attendance = await this.prisma.attendance.findUnique({
      where: { id: attendanceId },
    });

    if (!attendance) {
      throw new BadRequestException('Attendance not found');
    }

    let durationMin = attendance.durationMin;

    if (dto.checkInAt && dto.checkOutAt) {
      durationMin = Math.floor(
        (new Date(dto.checkOutAt).getTime() -
          new Date(dto.checkInAt).getTime()) /
          60000,
      );
    }

    return this.prisma.attendance.update({
      where: { id: attendanceId },
      data: {
        ...(dto.status && { status: dto.status }),
        ...(dto.checkInAt && { checkInAt: new Date(dto.checkInAt) }),
        ...(dto.checkOutAt && { checkOutAt: new Date(dto.checkOutAt) }),
        ...(durationMin && { durationMin }),
      },
    });
  }
}
