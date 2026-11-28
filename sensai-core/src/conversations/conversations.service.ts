import { Injectable, NotFoundException } from '@nestjs/common';
import { ConversationsRepository } from './conversations.repository';
import { LlmService } from '../llm/llm.service';

@Injectable()
export class ConversationsService {
  constructor(
    private readonly conversationsRepository: ConversationsRepository,
    private llmService: LlmService,
  ) {}

  async createConversation(userId: number, dto: any) {
    const conversation = this.conversationsRepository.createConversation({
      topic: dto.topic,
      userId,
    });
    return this.conversationsRepository.saveConversation(conversation);
  }

  async addMessage(userId: number, conversationId: number, dto: { content: string }) {
    const conversation = await this.conversationsRepository.findConversationByIdAndUser(
      conversationId,
      userId,
      ['messages'],
    );
    if (!conversation) {
      throw new NotFoundException(`Conversation not found with ID ${conversationId}`);
    }

    // 1. Save user message
    const userMessage = this.conversationsRepository.createMessage({
      conversationId,
      role: 'user',
      content: dto.content,
    });
    await this.conversationsRepository.saveMessage(userMessage);

    // 2. Fetch recent conversation history for context (last 20 messages)
    const recentMessages = await this.conversationsRepository.findRecentMessages(conversationId, 20);

    const history = recentMessages
      .slice(0, -1) // exclude the just-added user message
      .map((m) => ({
        role: (m.role === 'assistant' ? 'assistant' : 'user') as 'assistant' | 'user',
        content: m.content,
      }));

    // 3. Generate LLM response via Groq
    const aiResponseContent = await this.llmService.generateMentorResponse(history, dto.content);

    // 4. Save assistant message
    const assistantMessage = this.conversationsRepository.createMessage({
      conversationId,
      role: 'assistant',
      content: aiResponseContent,
    });
    await this.conversationsRepository.saveMessage(assistantMessage);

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
    const conversation = await this.conversationsRepository.findConversationByIdAndUser(
      conversationId,
      userId,
    );
    if (!conversation) {
      throw new NotFoundException(`Conversation not found with ID ${conversationId}`);
    }

    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await this.conversationsRepository.findMessagesAndCount(
      conversationId,
      skip,
      limit,
    );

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

  async findAllConversations(userId: number, query: any) {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await this.conversationsRepository.findConversationsByUser(
      userId,
      skip,
      limit,
    );

    return {
      data: data.map((c) => ({
        conversationId: c.id,
        topic: c.topic,
        startedAt: c.startedAt,
        endedAt: c.endedAt,
        hintCount: c.hintCount,
        directAnswerCount: c.directAnswerCount,
      })),
      page,
      limit,
      total,
    };
  }

  async updateConversation(userId: number, conversationId: number, dto: { topic: string }) {
    const conversation = await this.conversationsRepository.findConversationByIdAndUser(
      conversationId,
      userId,
    );
    if (!conversation) {
      throw new NotFoundException(`Conversation not found with ID ${conversationId}`);
    }

    if (dto.topic !== undefined) {
      conversation.topic = dto.topic;
    }

    const updated = await this.conversationsRepository.saveConversation(conversation);
    return {
      conversationId: updated.id,
      topic: updated.topic,
      startedAt: updated.startedAt,
      endedAt: updated.endedAt,
      hintCount: updated.hintCount,
      directAnswerCount: updated.directAnswerCount,
    };
  }

  async deleteConversation(userId: number, conversationId: number) {
    const conversation = await this.conversationsRepository.findConversationByIdAndUser(
      conversationId,
      userId,
    );
    if (!conversation) {
      throw new NotFoundException(`Conversation not found with ID ${conversationId}`);
    }

    await this.conversationsRepository.removeConversation(conversation);
    return { message: 'Conversation deleted successfully', conversationId };
  }
}
