import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Role } from '@prisma/client';

type RecentAttendanceItem = {
  id: string;
  checkInAt: Date;
  checkOutAt: Date | null;
  status: string;
  employee?: {
    user: {
      firstName: string;
      lastName: string | null;
    };
  };
};

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(user: any) {
    const now = new Date();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
      0,
      0,
      0,
      0,
    );

    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );

    const userDetail = await this.prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });

    if (!userDetail) {
      throw new ForbiddenException('User not found');
    }

    let employeeId: string | null = null;

    if (userDetail.role === Role.EMPLOYEE) {
      const employee = await this.prisma.employee.findUnique({
        where: { userId: userDetail.id },
        select: { id: true },
      });

      if (!employee) {
        throw new ForbiddenException('Employee profile not found');
      }

      employeeId = employee.id;
    }

    let total = 0;
    let present = 0;
    let onLeave = 0;
    let notPresentYet = 0;

    if (userDetail.role) {
      [total, present, onLeave] = await Promise.all([
        this.prisma.employee.count(),

        this.prisma.attendance.count({
          where: {
            status: 'PRESENT',
            checkInAt: {
              gte: startOfToday,
              lte: endOfToday,
            },
          },
        }),

        this.prisma.leave.count({
          where: {
            status: 'APPROVED',
            startDate: { lte: endOfToday },
            endDate: { gte: startOfToday },
          },
        }),
      ]);

      notPresentYet = Math.max(total - present - onLeave, 0);
    }

    const holidays = await this.prisma.holiday.findMany({
      where: {
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      orderBy: { date: 'asc' },
      select: {
        id: true,
        name: true,
        date: true,
      },
    });

    let leaves: { date: string }[] = [];
    let leaveCount = 0;

    if (employeeId) {
      const approvedLeaves = await this.prisma.leave.findMany({
        where: {
          employeeId,
          status: 'APPROVED',
          startDate: { lte: endOfMonth },
          endDate: { gte: startOfMonth },
        },
      });

      leaveCount = approvedLeaves.length;

      leaves = approvedLeaves.flatMap((l) => {
        const days: { date: string }[] = [];
        const from = new Date(l.startDate);
        const to = new Date(l.endDate);

        for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
          days.push({ date: new Date(d).toISOString() });
        }

        return days;
      });
    }

    let recentAttendance: RecentAttendanceItem[] = [];

    if (employeeId) {
      recentAttendance = await this.prisma.attendance.findMany({
        where: { employeeId },
        orderBy: { checkInAt: 'desc' },
        take: 3,
        select: {
          id: true,
          checkInAt: true,
          checkOutAt: true,
          durationMin: true,
          status: true,
          employee: {
            select: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    } else if (userDetail.role === Role.ADMIN || userDetail.role === Role.HR) {
      recentAttendance = await this.prisma.attendance.findMany({
        orderBy: { checkInAt: 'desc' },
        take: 3,
        select: {
          id: true,
          checkInAt: true,
          checkOutAt: true,
          durationMin: true, 
          status: true,
          employee: {
            select: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    }

    return {
      user: userDetail,
      cards: {
        total,
        present,
        onLeave,
        notPresentYet,
      },
      holidays,
      leaves,
      leaveCount,
      recentAttendance,
    };
  }
}
