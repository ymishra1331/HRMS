import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { LeaveStatus } from '@prisma/client';

@Injectable()
export class LeaveService {
  constructor(private prisma: PrismaService) {}

  async applyLeave(userId: string, dto: CreateLeaveDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (new Date(dto.startDate) > new Date(dto.endDate)) {
      throw new BadRequestException('Start date cannot be after end date');
    }

    return this.prisma.leave.create({
      data: {
        employeeId: employee.id,
        type: dto.type,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        days: dto.days,
        reason: dto.reason,
        status: LeaveStatus.PENDING,
      },
    });
  }

  async getMyLeaves(userId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return this.prisma.leave.findMany({
      where: { employeeId: employee.id },
      orderBy: { appliedAt: 'desc' },
    });
  }

  async getPendingLeaves() {
    return this.prisma.leave.findMany({
      where: { status: LeaveStatus.PENDING },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { appliedAt: 'asc' },
    });
  }

  async approveLeave(leaveId: string, reviewerUserId: string) {
    const leave = await this.prisma.leave.findUnique({
      where: { id: leaveId },
    });

    if (!leave) {
      throw new NotFoundException('Leave not found');
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Leave already reviewed');
    }

    return this.prisma.leave.update({
      where: { id: leaveId },
      data: {
        status: LeaveStatus.APPROVED,
        reviewedAt: new Date(),
        reviewerId: reviewerUserId,
      },
    });
  }

  async rejectLeave(
    leaveId: string,
    reason: string | undefined,
    reviewerUserId: string,
  ) {
    const leave = await this.prisma.leave.findUnique({
      where: { id: leaveId },
    });

    if (!leave) {
      throw new NotFoundException('Leave not found');
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Leave already reviewed');
    }

    return this.prisma.leave.update({
      where: { id: leaveId },
      data: {
        status: LeaveStatus.REJECTED,
        reviewedAt: new Date(),
        reviewerId: reviewerUserId,
        reason,
      },
    });
  }

  async isOnLeave(employeeId: string, date: Date): Promise<boolean> {
    const leave = await this.prisma.leave.findFirst({
      where: {
        employeeId,
        status: LeaveStatus.APPROVED,
        startDate: { lte: date },
        endDate: { gte: date },
      },
    });

    return !!leave;
  }

  async getApprovedLeaveSummary(employeeId: string, year: number) {
    console.log('📌 SUMMARY REQUEST', { employeeId, year });

    const yearStart = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
    const yearEnd = new Date(Date.UTC(year, 11, 31, 23, 59, 59));

    console.log('📅 RANGE', { yearStart, yearEnd });

    const leaves = await this.prisma.leave.findMany({
      where: {
        employeeId,
        status: LeaveStatus.APPROVED,
        startDate: { lte: yearEnd },
        endDate: { gte: yearStart },
      },
    });

    console.log('🧾 MATCHED LEAVES');
    leaves.forEach((l) => console.log(JSON.stringify(l, null, 2)));

    const summary = {
      CASUAL: 0,
      SICK: 0,
      EARNED: 0,
      UNPAID: 0,
    };

    for (const leave of leaves) {
      console.log('➕ ADD', leave.type, leave.days);
      summary[leave.type] += leave.days ?? 0;
    }

    console.log('✅ SUMMARY RESULT', summary);

    return summary;
  }
}
