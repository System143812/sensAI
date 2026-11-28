import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LearningProgress } from './entities/learning-progress.entity';

@Injectable()
export class LearningProgressService {
  constructor(
    @InjectRepository(LearningProgress)
    private progressRepository: Repository<LearningProgress>,
  ) {}

  async findProgress(userId: number, topic?: string) {
    const where: any = { userId };
    if (topic) where.topic = topic;

    const [data, total] = await this.progressRepository.findAndCount({
      where,
      order: { lastAssessed: 'DESC' },
    });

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
