import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
} from '@nestjs/common';
import { PlannerService } from './planner.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('api/v1')
export class PlannerController {
  constructor(private readonly plannerService: PlannerService) {}

  @Post('tasks')
  async createTask(@Req() req, @Body() dto: any) {
    return this.plannerService.createTask(req.user.userId, dto);
  }

  @Get('tasks')
  async findTasks(@Req() req, @Query() query: any) {
    return this.plannerService.findTasks(req.user.userId, query);
  }

  @Put('tasks/:id')
  async replaceTask(@Req() req, @Param('id') id: string, @Body() dto: any) {
    return this.plannerService.replaceTask(req.user.userId, +id, dto);
  }

  @Patch('tasks/:id')
  async updateTask(@Req() req, @Param('id') id: string, @Body() dto: any) {
    return this.plannerService.updateTask(req.user.userId, +id, dto);
  }

  @Delete('tasks/:id')
  @HttpCode(204)
  async removeTask(@Req() req, @Param('id') id: string) {
    return this.plannerService.removeTask(req.user.userId, +id);
  }

  @Post('schedules')
  async createSchedule(@Req() req, @Body() dto: any) {
    return this.plannerService.createSchedule(req.user.userId, dto);
  }

  @Get('schedules')
  async findSchedules(@Req() req, @Query() query: any) {
    return this.plannerService.findSchedules(req.user.userId, query);
  }

  @Post('commitments')
  async createCommitment(@Req() req, @Body() dto: any) {
    return this.plannerService.createCommitment(req.user.userId, dto);
  }

  @Get('commitments')
  async findCommitments(@Req() req, @Query() query: any) {
    return this.plannerService.findCommitments(req.user.userId, query);
  }

  @Patch('commitments/:id')
  async updateCommitment(@Req() req, @Param('id') id: string, @Body() dto: any) {
    return this.plannerService.updateCommitment(req.user.userId, +id, dto);
  }
}
