import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment } from './entities/assessment.entity';

@Injectable()
export class AssessmentsService {
  constructor(
    @InjectRepository(Assessment)
    private assessmentRepository: Repository<Assessment>,
  ) {}

  async createAssessment(userId: number, dto: any) {
    const assessment = this.assessmentRepository.create({
      topic: dto.topic,
      questionsJson: typeof dto.questionsJson === 'string' ? dto.questionsJson : JSON.stringify(dto.questionsJson || []),
      wasIndependent: dto.wasIndependent !== undefined ? dto.wasIndependent : true,
      userId,
    });
    const saved = await this.assessmentRepository.save(assessment);
    return {
      assessmentId: saved.id,
      topic: saved.topic,
      questionsJson: JSON.parse(saved.questionsJson || '[]'),
      score: saved.score,
      completedAt: saved.completedAt,
      wasIndependent: saved.wasIndependent,
    };
  }

  async findAssessments(userId: number, query: any) {
    const where: any = { userId };
    if (query?.topic) where.topic = query.topic;

    const page = parseInt(query?.page, 10) || 1;
    const limit = parseInt(query?.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.assessmentRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { completedAt: 'DESC' },
    });

    return {
      data: data.map((a) => ({
        assessmentId: a.id,
        topic: a.topic,
        questionsJson: JSON.parse(a.questionsJson || '[]'),
        score: a.score,
        completedAt: a.completedAt,
        wasIndependent: a.wasIndependent,
      })),
      page,
      limit,
      total,
    };
  }

  async submitAssessment(userId: number, id: number, dto: any) {
    const assessment = await this.assessmentRepository.findOne({ where: { id, userId } });
    if (!assessment) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Assessment not found.',
        errors: [`No assessment exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    if (assessment.completedAt && assessment.score !== null) {
      throw new ConflictException({
        success: false,
        statusCode: 409,
        message: 'Already submitted.',
        errors: [`Assessment ${id} was completed on ${assessment.completedAt.toISOString().split('T')[0]}.`],
        timestamp: new Date().toISOString(),
      });
    }

    assessment.answersJson = typeof dto.answersJson === 'string' ? dto.answersJson : JSON.stringify(dto.answersJson || []);
    // Simple grading logic or default score calculation
    assessment.score = dto.score !== undefined ? dto.score : 85;
    assessment.completedAt = new Date();

    const updated = await this.assessmentRepository.save(assessment);
    return {
      assessmentId: updated.id,
      topic: updated.topic,
      score: updated.score,
      completedAt: updated.completedAt,
      wasIndependent: updated.wasIndependent,
    };
  }
}
