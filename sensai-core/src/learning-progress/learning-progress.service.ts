import { Injectable } from '@nestjs/common';
import { LearningProgressRepository } from './learning-progress.repository';

@Injectable()
export class LearningProgressService {
  constructor(private readonly progressRepository: LearningProgressRepository) {}

  async findProgress(userId: number, topic?: string) {
    const where: any = { userId };
    if (topic) where.topic = topic;

    const [data, total] = await this.progressRepository.findAndCount(where);

    return {
      data: data.map((p) => ({
        progressId: p.id,
        topic: p.topic,
        masteryLevel: p.masteryLevel,
        lastAssessed: p.lastAssessed,
        hintsUsed: p.hintsUsed,
        independentSuccessCount: p.independentSuccessCount,
      })),
      page: 1,
      limit: 10,
      total,
    };
  }
}
