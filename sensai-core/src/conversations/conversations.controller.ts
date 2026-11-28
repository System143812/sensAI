import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req, HttpCode } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Request } from 'express';

interface RequestWithUser extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@UseGuards(JwtAuthGuard)
@Controller('api/v1/conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  async createConversation(@Req() req: RequestWithUser, @Body() dto: any) {
    const conv = await this.conversationsService.createConversation(req.user.userId, dto);
    return {
      conversationId: conv.id,
      topic: conv.topic,
      startedAt: conv.startedAt,
      endedAt: conv.endedAt,
      hintCount: conv.hintCount,
      directAnswerCount: conv.directAnswerCount,
    };
  }

  @Get()
  async findAllConversations(@Req() req: RequestWithUser, @Query() query: any) {
    return this.conversationsService.findAllConversations(req.user.userId, query);
  }

  @Patch(':id')
  async updateConversation(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: { topic: string },
  ) {
    return this.conversationsService.updateConversation(req.user.userId, +id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async deleteConversation(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.conversationsService.deleteConversation(req.user.userId, +id);
  }

  @Post(':id/messages')
  async addMessage(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: { content: string },
  ) {
    return this.conversationsService.addMessage(req.user.userId, +id, dto);
  }

  @Get(':id/messages')
  async getMessages(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Query() query: any,
  ) {
    return this.conversationsService.getMessages(req.user.userId, +id, query);
  }
}
