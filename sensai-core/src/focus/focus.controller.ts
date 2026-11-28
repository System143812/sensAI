import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { FocusService } from './focus.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('api/v1/focus-sessions')
export class FocusController {
  constructor(private readonly focusService: FocusService) {}

  @Post()
  async createSession(@Req() req, @Body() dto: any) {
    return this.focusService.createSession(req.user.userId, dto);
  }

  @Get()
  async findSessions(@Req() req, @Query() query: any) {
    return this.focusService.findSessions(req.user.userId, query);
  }

  @Patch(':id')
  async endSession(@Req() req, @Param('id') id: string, @Body() dto: any) {
    return this.focusService.endSession(req.user.userId, +id, dto);
  }

  @Get(':id/interventions')
  async getInterventions(@Req() req, @Param('id') id: string) {
    return this.focusService.getInterventions(req.user.userId, +id);
  }
}
