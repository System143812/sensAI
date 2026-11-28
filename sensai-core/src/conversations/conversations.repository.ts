import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';

@Injectable()
export class ConversationsRepository {
  constructor(
    @InjectRepository(Conversation)
    public readonly conversationRepo: Repository<Conversation>,
    @InjectRepository(Message)
    public readonly messageRepo: Repository<Message>,
  ) {}

  createConversation(data: Partial<Conversation>): Conversation {
    return this.conversationRepo.create(data);
  }

  async saveConversation(conversation: Conversation): Promise<Conversation> {
    return this.conversationRepo.save(conversation);
  }

  async findConversationByIdAndUser(id: number, userId: number, relations?: string[]): Promise<Conversation | null> {
    return this.conversationRepo.findOne({
      where: { id, userId },
      relations: relations || [],
    });
  }

  async findConversationsByUser(userId: number, skip: number, take: number) {
    return this.conversationRepo.findAndCount({
      where: { userId },
      order: { startedAt: 'DESC' },
      skip,
      take,
    });
  }

  async removeConversation(conversation: Conversation): Promise<Conversation> {
    return this.conversationRepo.remove(conversation);
  }

  createMessage(data: Partial<Message>): Message {
    return this.messageRepo.create(data);
  }

  async saveMessage(message: Message): Promise<Message> {
    return this.messageRepo.save(message);
  }

  async findRecentMessages(conversationId: number, take: number): Promise<Message[]> {
    return this.messageRepo.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      take,
    });
  }

  async findMessagesAndCount(conversationId: number, skip: number, take: number) {
    return this.messageRepo.findAndCount({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      skip,
      take,
    });
  }
}
