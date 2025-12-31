import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AttendanceStatus } from '@prisma/client';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getStats(user: any) {
    const departments = await this.prisma.employee.groupBy({
      by: ['department'],
      _count: { department: true },
    });

    const attendance = await this.prisma.attendance.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    const result = {
      PRESENT: 0,
      ON_LEAVE: 0,
      ABSENT: 0,
    };

    attendance.forEach((a) => {
      result[a.status] = a._count.status;
    });

    return {
      departments: departments.map((d) => ({
        department: d.department || 'Unassigned',
        count: d._count.department,
      })),

      attendance: result,
    };
  }
}
