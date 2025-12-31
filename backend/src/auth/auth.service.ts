import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { EmailService } from './email.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: Role.EMPLOYEE,
      },
    });
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    const access_token = await this.signToken(user);
    const refresh_token = await this.signRefreshToken(user);

    return { user, access_token, refresh_token };
  }

  private async signToken(user: any) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      type: 'access',
    };

    return this.jwtService.signAsync(payload, { expiresIn: '15m' });
  }

  private async signRefreshToken(user: any) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      type: 'refresh',
    };

    return this.jwtService.signAsync(payload, { expiresIn: '7d' });
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const payload: any = await this.jwtService.verifyAsync(refreshToken);

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.userId },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const access_token = await this.signToken(user);
      return { access_token };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) return;

    const expiresMinutes = Number(process.env.RESET_TOKEN_EXP_MINUTES || 30);
    const expiresIn = expiresMinutes * 60;

    const payload = {
      sub: user.id,
      email: user.email,
      type: 'reset',
    };

    const token = await this.jwtService.signAsync(payload, { expiresIn });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetUrl = `${frontendUrl}/auth/reset?token=${token}`;

    await this.emailService.sendResetPasswordEmail(user.email, resetUrl);
  }

  async resetPassword(token: string, newPassword: string) {
    let payload: any;

    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new BadRequestException('Reset link is invalid or has expired');
    }

    if (!payload || payload.type !== 'reset' || !payload.sub) {
      throw new BadRequestException('Invalid reset token');
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: payload.sub },
      data: { password: hashed },
    });
  }
}
