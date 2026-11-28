import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment } from './entities/assessment.entity';

@Injectable()
export class AssessmentsRepository {
  constructor(
    @InjectRepository(Assessment)
    private readonly repository: Repository<Assessment>,
  ) {}

  create(data: Partial<Assessment>): Assessment {
    return this.repository.create(data);
  }

  async save(assessment: Assessment): Promise<Assessment> {
    return this.repository.save(assessment);
  }

  async findAndCount(where: any, skip: number, take: number) {
    return this.repository.findAndCount({
      where,
      skip,
      take,
      order: { completedAt: 'DESC' },
    });
  }

  async findByIdAndUser(id: number, userId: number): Promise<Assessment | null> {
    return this.repository.findOne({ where: { id, userId } });
  }
}
