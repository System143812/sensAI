import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { AssessmentsService } from './assessments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('api/v1/assessments')
export class AssessmentsController {
  constructor(private readonly assessmentsService: AssessmentsService) {}

  @Post()
  async createAssessment(@Req() req, @Body() dto: any) {
    return this.assessmentsService.createAssessment(req.user.userId, dto);
  }

  @Get()
  async findAssessments(@Req() req, @Query() query: any) {
    return this.assessmentsService.findAssessments(req.user.userId, query);
  }

  @Patch(':id')
  async submitAssessment(@Req() req, @Param('id') id: string, @Body() dto: any) {
    return this.assessmentsService.submitAssessment(req.user.userId, +id, dto);
  }
}
