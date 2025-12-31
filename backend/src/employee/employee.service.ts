import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class EmployeeService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEmployeeDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    const existingEmployeeByEmail = await this.prisma.employee.findFirst({
      where: { user: { email: dto.email } },
      include: { user: true },
    });

    if (existingUser || existingEmployeeByEmail) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const userData = {
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
    };

    const employeeData: any = {
      employeeId: dto.employeeId,
      designation: dto.designation,
      department: dto.department,
      joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : undefined,
      phone: dto.phone,
      location: dto.location,
      profileUrl: dto.profileUrl,
    };

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: userData });
      const employee = await tx.employee.create({
        data: { ...employeeData, userId: user.id },
        include: { user: true },
      });
      return employee;
    });

    return result;
  }

  async findAll() {
    return this.prisma.employee.findMany({ include: { user: true } });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Employee not found');

    const user = await this.prisma.user.findUnique({
      where: { id: employee.userId },
    });
    if (!user) throw new NotFoundException('Associated user not found');

    if (dto.email && dto.email !== user.email) {
      const emailInUser = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      const emailInEmployee = await this.prisma.employee.findFirst({
        where: { user: { email: dto.email } },
        include: { user: true },
      });
      if (
        emailInUser ||
        (emailInEmployee && emailInEmployee.userId !== user.id)
      ) {
        throw new ConflictException('Email already in use');
      }
    }

    const employeeUpdateData: any = {};
    if (dto.designation !== undefined)
      employeeUpdateData.designation = dto.designation;
    if (dto.department !== undefined)
      employeeUpdateData.department = dto.department;
    if (dto.joiningDate !== undefined)
      employeeUpdateData.joiningDate = new Date(dto.joiningDate);
    if (dto.phone !== undefined) employeeUpdateData.phone = dto.phone;
    if (dto.location !== undefined) employeeUpdateData.location = dto.location;
    if (dto.profileUrl !== undefined)
      employeeUpdateData.profileUrl = dto.profileUrl;

    const userUpdateData: any = {};
    if (dto.email !== undefined) userUpdateData.email = dto.email;
    if (dto.firstName !== undefined) userUpdateData.firstName = dto.firstName;
    if (dto.lastName !== undefined) userUpdateData.lastName = dto.lastName;
    if (dto.password !== undefined)
      userUpdateData.password = await bcrypt.hash(dto.password, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      await tx.employee.update({
        where: { id },
        data: employeeUpdateData,
      });

      if (Object.keys(userUpdateData).length > 0) {
        await tx.user.update({
          where: { id: employee.userId },
          data: userUpdateData,
        });
      }

      const reloaded = await tx.employee.findUnique({
        where: { id },
        include: { user: true },
      });

      return reloaded;
    });

    return result;
  }

  async remove(id: string) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Employee not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.employee.delete({ where: { id } });
      await tx.user.delete({ where: { id: employee.userId } });
    });

    return { id, deleted: true };
  }

  async findByUserId(userId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    return employee;
  }
}
