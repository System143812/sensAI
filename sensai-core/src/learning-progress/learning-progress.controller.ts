import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { LearningProgressService } from './learning-progress.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('api/v1/learning-progress')
export class LearningProgressController {
  constructor(private readonly progressService: LearningProgressService) {}

  @Get()
  async findProgress(@Req() req, @Query('topic') topic?: string) {
    return this.progressService.findProgress(req.user.userId, topic);
  }
}
