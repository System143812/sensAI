import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { Schedule } from './entities/schedule.entity';
import { Commitment } from './entities/commitment.entity';

@Injectable()
export class PlannerRepository {
  constructor(
    @InjectRepository(Task)
    public readonly taskRepo: Repository<Task>,
    @InjectRepository(Schedule)
    public readonly scheduleRepo: Repository<Schedule>,
    @InjectRepository(Commitment)
    public readonly commitmentRepo: Repository<Commitment>,
  ) {}

  // Task methods
  createTask(data: Partial<Task>): Task {
    return this.taskRepo.create(data);
  }
  async saveTask(task: Task): Promise<Task> {
    return this.taskRepo.save(task);
  }
  async findTasksAndCount(where: any, skip: number, take: number) {
    return this.taskRepo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }
  async findTaskByIdAndUser(id: number, userId: number): Promise<Task | null> {
    return this.taskRepo.findOne({ where: { id, userId } });
  }
  async deleteTask(id: number): Promise<void> {
    await this.taskRepo.delete(id);
  }

  // Schedule methods
  createSchedule(data: Partial<Schedule>): Schedule {
    return this.scheduleRepo.create(data);
  }
  async saveSchedule(schedule: Schedule): Promise<Schedule> {
    return this.scheduleRepo.save(schedule);
  }
  async findSchedulesAndCount(where: any, skip: number, take: number) {
    return this.scheduleRepo.findAndCount({
      where,
      skip,
      take,
    });
  }

  // Commitment methods
  createCommitment(data: Partial<Commitment>): Commitment {
    return this.commitmentRepo.create(data);
  }
  async saveCommitment(commitment: Commitment): Promise<Commitment> {
    return this.commitmentRepo.save(commitment);
  }
  async findCommitmentsAndCount(where: any, skip: number, take: number) {
    return this.commitmentRepo.findAndCount({
      where,
      skip,
      take,
    });
  }
  async findCommitmentByIdAndUser(id: number, userId: number): Promise<Commitment | null> {
    return this.commitmentRepo.findOne({ where: { id, userId } });
  }
}
