import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { LeaveService } from './leave.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { RejectLeaveDto } from './dto/reject-leave.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('leaves')
@ApiBearerAuth()
@Controller('leaves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) { }

  @Roles('EMPLOYEE')
  @Post()
  applyLeave(@Req() req, @Body() dto: CreateLeaveDto) {
    return this.leaveService.applyLeave(req.user.userId, dto);
  }

  @Roles('EMPLOYEE')
  @Get('me')
  getMyLeaves(@Req() req) {
    return this.leaveService.getMyLeaves(req.user.userId);
  }

  @Roles('HR', 'ADMIN')
  @Get()
  getPendingLeaves() {
    return this.leaveService.getPendingLeaves();
  }

  @Roles('HR', 'ADMIN')
  @Patch(':id/approve')
  approveLeave(@Param('id') id: string, @Req() req) {
    return this.leaveService.approveLeave(id, req.user.userId);
  }

  @Roles('HR', 'ADMIN')
  @Patch(':id/reject')
  rejectLeave(
    @Param('id') id: string,
    @Body() dto: RejectLeaveDto,
    @Req() req,
  ) {
    return this.leaveService.rejectLeave(id, dto.reason, req.user.userId);
  }

  @Roles('HR', 'ADMIN')
  @Get(':employeeId/summary')
  getLeaveSummary(
    @Param('employeeId') employeeId: string,
    @Query('year') year: string,
  ) {
    return this.leaveService.getApprovedLeaveSummary(employeeId, Number(year));
  }
}
