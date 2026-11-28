import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';
import { LlmService } from '../llm/llm.service';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    private llmService: LlmService,
  ) {}

  async createConversation(userId: number, dto: any) {
    const conversation = this.conversationRepository.create({
      topic: dto.topic,
      userId,
    });
    return this.conversationRepository.save(conversation);
  }

  async addMessage(userId: number, conversationId: number, dto: { content: string }) {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId, userId },
      relations: ['messages'],
    });
    if (!conversation) {
      throw new NotFoundException(`Conversation not found with ID ${conversationId}`);
    }

    // 1. Save user message
    const userMessage = this.messageRepository.create({
      conversationId,
      role: 'user',
      content: dto.content,
    });
    await this.messageRepository.save(userMessage);

    // 2. Fetch recent conversation history for context (last 20 messages)
    const recentMessages = await this.messageRepository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      take: 20,
    });

    const history = recentMessages
      .slice(0, -1) // exclude the just-added user message
      .map((m) => ({
        role: (m.role === 'assistant' ? 'assistant' : 'user') as 'assistant' | 'user',
        content: m.content,
      }));

    // 3. Generate LLM response via Groq
    const aiResponseContent = await this.llmService.generateMentorResponse(history, dto.content);

    // 4. Save assistant message
    const assistantMessage = this.messageRepository.create({
      conversationId,
      role: 'assistant',
      content: aiResponseContent,
    });
    await this.messageRepository.save(assistantMessage);

    return {
      userMessage: {
        messageId: userMessage.id,
        role: userMessage.role,
        content: userMessage.content,
        createdAt: userMessage.createdAt,
      },
      assistantMessage: {
        messageId: assistantMessage.id,
        role: assistantMessage.role,
        content: assistantMessage.content,
        createdAt: assistantMessage.createdAt,
      },
    };
  }

  async getMessages(userId: number, conversationId: number, query: any) {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId, userId },
    });
    if (!conversation) {
      throw new NotFoundException(`Conversation not found with ID ${conversationId}`);
    }

    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await this.messageRepository.findAndCount({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      skip,
      take: limit,
    });

    return {
      data: data.map((m) => ({
        messageId: m.id,
        conversationId: m.conversationId,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt,
      })),
      page,
      limit,
      total,
    };
  }
}
