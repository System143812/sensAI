import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LearningProgress } from './entities/learning-progress.entity';

@Injectable()
export class LearningProgressRepository {
  constructor(
    @InjectRepository(LearningProgress)
    private readonly repository: Repository<LearningProgress>,
  ) {}

  async findAndCount(where: any) {
    return this.repository.findAndCount({
      where,
      order: { lastAssessed: 'DESC' },
    });
  }
}
