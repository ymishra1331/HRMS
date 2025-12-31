import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class DocumentService {
  constructor(private prisma: PrismaService) {}

  async create(user: any, employeeId: string, file, fileType?: string) {
    if (user.role === Role.EMPLOYEE) {
      const employee = await this.prisma.employee.findUnique({
        where: { userId: user.userId },
      });

      if (!employee || employee.id !== employeeId) {
        throw new ForbiddenException(
          'You cannot upload documents for another employee',
        );
      }
    }

    const fileUrl = `http://localhost:4000/uploads/documents/${file.filename}`;

    return this.prisma.document.create({
      data: {
        employeeId,
        fileUrl,
        fileType: fileType ?? file.mimetype,
      },
    });
  }

  async findByEmployee(user: any, employeeId: string) {
    if (user.role === Role.EMPLOYEE) {
      const employee = await this.prisma.employee.findUnique({
        where: { userId: user.userId },
      });

      if (!employee || employee.id !== employeeId) {
        throw new ForbiddenException('Access denied');
      }
    }

    return this.prisma.document.findMany({
      where: { employeeId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async findOne(user: any, documentId: string) {
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (user.role === Role.ADMIN || user.role === Role.HR) {
      return document;
    }

    if (user.role === Role.EMPLOYEE) {
      const employee = await this.prisma.employee.findUnique({
        where: { userId: user.userId },
      });

      if (employee && employee.id === document.employeeId) {
        return document;
      }
    }

    throw new ForbiddenException('Access denied');
  }
}
