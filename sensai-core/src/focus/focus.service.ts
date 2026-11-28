import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { FocusRepository } from './focus.repository';

@Injectable()
export class FocusService {
  constructor(private readonly focusRepository: FocusRepository) {}

  async createSession(userId: number, dto: any) {
    const active = await this.focusRepository.findActiveSession(userId);
    if (active) {
      throw new ConflictException({
        success: false,
        statusCode: 409,
        message: 'Session already running.',
        errors: [`End focus session ${active.id} before starting a new one.`],
        timestamp: new Date().toISOString(),
      });
    }

    const session = this.focusRepository.createSession({
      plannedActivity: dto.plannedActivity,
      userId,
    });
    const saved = await this.focusRepository.saveSession(session);
    return {
      focusSessionId: saved.id,
      plannedActivity: saved.plannedActivity,
      startedAt: saved.startedAt,
      endedAt: saved.endedAt,
      distractionCount: saved.distractionCount,
    };
  }

  async endSession(userId: number, id: number, dto: any) {
    const session = await this.focusRepository.findSessionByIdAndUser(id, userId);
    if (!session) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Focus session not found.',
        errors: [`No focus session exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    const endedAt = dto.endedAt ? new Date(dto.endedAt) : new Date();
    if (endedAt <= new Date(session.startedAt)) {
      throw new BadRequestException({
        success: false,
        statusCode: 400,
        message: 'Invalid request.',
        errors: ['endedAt must be later than startedAt.'],
        timestamp: new Date().toISOString(),
      });
    }

    session.endedAt = endedAt;
    if (dto.distractionCount !== undefined) {
      session.distractionCount = dto.distractionCount;
    }

    const updated = await this.focusRepository.saveSession(session);
    return {
      focusSessionId: updated.id,
      plannedActivity: updated.plannedActivity,
      startedAt: updated.startedAt,
      endedAt: updated.endedAt,
      distractionCount: updated.distractionCount,
    };
  }

  async findSessions(userId: number, query: any) {
    const page = parseInt(query?.page, 10) || 1;
    const limit = parseInt(query?.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.focusRepository.findSessionsAndCount(userId, skip, limit);

    return {
      data: data.map((s) => ({
        focusSessionId: s.id,
        plannedActivity: s.plannedActivity,
        startedAt: s.startedAt,
        endedAt: s.endedAt,
        distractionCount: s.distractionCount,
      })),
      page,
      limit,
      total,
    };
  }

  async getInterventions(userId: number, sessionId: number) {
    const session = await this.focusRepository.findSessionByIdAndUser(sessionId, userId);
    if (!session) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Focus session not found.',
        errors: [`No focus session exists with ID ${sessionId}.`],
        timestamp: new Date().toISOString(),
      });
    }

    const interventions = await this.focusRepository.findInterventions(sessionId);

    return {
      data: interventions.map((i) => ({
        interventionId: i.id,
        focusSessionId: i.focusSessionId,
        type: i.type,
        message: i.message,
        deliveredAt: i.deliveredAt,
        userResponse: i.userResponse,
        wasEffective: i.wasEffective,
      })),
      page: 1,
      limit: 10,
      total: interventions.length,
    };
  }
}
