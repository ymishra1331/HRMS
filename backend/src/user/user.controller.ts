import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { UpdateMeDto } from './dto/update-me.dto';
import { ApiTags } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('user')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  async getMe(@Req() req: any) {
    return this.userService.getMe(req.user.userId);
  }

  @Post('me')
  @HttpCode(200)
  async updateMe(@Req() req: any, @Body() dto: UpdateMeDto) {
    return this.userService.updateMe(req.user.userId, dto);
  }
}
