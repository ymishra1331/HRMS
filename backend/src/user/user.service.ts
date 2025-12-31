import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateMeDto } from './dto/update-me.dto';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async updateMe(userId: string, dto: UpdateMeDto) {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employee: true },
    });

    if (!existing) throw new NotFoundException('User not found');

    const userData: Partial<{ firstName: string; lastName: string }> = {};
    if (dto.firstName !== undefined) userData.firstName = dto.firstName;
    if (dto.lastName !== undefined) userData.lastName = dto.lastName;

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedUser = Object.keys(userData).length
        ? await tx.user.update({
            where: { id: userId },
            data: userData,
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          })
        : existing;

      let updatedEmployee: any = null;

      if (existing.employee) {
        const empData: Partial<{
          phone: string;
          location: string;
          profileUrl: string;
        }> = {};
        if (dto.phone !== undefined) empData.phone = dto.phone;
        if (dto.location !== undefined) empData.location = dto.location;
        if (dto.profileUrl !== undefined) empData.profileUrl = dto.profileUrl;

        if (Object.keys(empData).length) {
          await tx.employee.updateMany({
            where: { userId: userId },
            data: empData,
          });

          updatedEmployee = await tx.employee.findFirst({
            where: { userId: userId },
            select: {
              id: true,
              employeeId: true,
              designation: true,
              department: true,
              phone: true,
              location: true,
              profileUrl: true,
            },
          });
        }
      }

      return {
        user: updatedUser,
        employee: updatedEmployee ?? existing.employee ?? null,
      };
    });

    return { message: 'Profile updated', data: result };
  }

  async getMe(userId: string) {
    if (!userId) {
      throw new BadRequestException('userId is required to fetch profile');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        employee: {
          select: {
            id: true,
            employeeId: true,
            designation: true,
            department: true,
            joiningDate: true,
            phone: true,
            location: true,
            profileUrl: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
