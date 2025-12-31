import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHolidayDto } from './dto/create-holiday.dto';
import { UpdateHolidayDto } from './dto/update-holiday.dto';

@Injectable()
export class HolidayService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateHolidayDto) {
    const exists = await this.prisma.holiday.findFirst({
      where: { date: dto.date },
    });
    if (!exists) {
      return this.prisma.holiday.create({ data: dto });
    }
    throw new ConflictException('Holiday Already Exists');
  }

  async findAll() {
    return this.prisma.holiday.findMany({ orderBy: { date: 'asc' } });
  }

  async findOne(id: string) {
    const holiday = await this.prisma.holiday.findUnique({ where: { id } });
    if (!holiday) throw new NotFoundException('Holiday not found');
    return holiday;
  }

  async update(id: string, dto: UpdateHolidayDto) {
    await this.findOne(id);

    const exists = await this.prisma.holiday.findFirst({
      where: { date: dto.date },
    });
    if (exists) {
      throw new ConflictException('Holiday Already Exists');
    }

    return this.prisma.holiday.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.holiday.delete({ where: { id } });
  }
}
