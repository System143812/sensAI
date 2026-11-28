import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { FocusSession } from './entities/focus-session.entity';
import { Intervention } from './entities/intervention.entity';

@Injectable()
export class FocusRepository {
  constructor(
    @InjectRepository(FocusSession)
    public readonly sessionRepo: Repository<FocusSession>,
    @InjectRepository(Intervention)
    public readonly interventionRepo: Repository<Intervention>,
  ) {}

  createSession(data: Partial<FocusSession>): FocusSession {
    return this.sessionRepo.create(data);
  }

  async saveSession(session: FocusSession): Promise<FocusSession> {
    return this.sessionRepo.save(session);
  }

  async findActiveSession(userId: number): Promise<FocusSession | null> {
    return this.sessionRepo.findOne({
      where: { userId, endedAt: IsNull() },
    });
  }

  async findSessionByIdAndUser(id: number, userId: number): Promise<FocusSession | null> {
    return this.sessionRepo.findOne({ where: { id, userId } });
  }

  async findSessionsAndCount(userId: number, skip: number, take: number) {
    return this.sessionRepo.findAndCount({
      where: { userId },
      order: { startedAt: 'DESC' },
      skip,
      take,
    });
  }

  async findInterventions(sessionId: number): Promise<Intervention[]> {
    return this.interventionRepo.find({
      where: { focusSessionId: sessionId },
      order: { deliveredAt: 'ASC' },
    });
  }
}
