import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { Schedule } from './entities/schedule.entity';
import { Commitment } from './entities/commitment.entity';

@Injectable()
export class PlannerService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(Schedule)
    private scheduleRepository: Repository<Schedule>,
    @InjectRepository(Commitment)
    private commitmentRepository: Repository<Commitment>,
  ) {}

  // Tasks
  async createTask(userId: number, dto: any) {
    if (!dto.title) {
      throw new BadRequestException({
        success: false,
        statusCode: 400,
        message: 'Invalid request.',
        errors: ['title is required.'],
        timestamp: new Date().toISOString(),
      });
    }
    const task = this.taskRepository.create({
      title: dto.title,
      description: dto.description,
      priority: dto.priority || 'Medium',
      status: dto.status || 'Pending',
      dueDate: dto.dueDate,
      userId,
    });
    const saved = await this.taskRepository.save(task);
    return {
      taskId: saved.id,
      title: saved.title,
      description: saved.description,
      priority: saved.priority,
      status: saved.status,
      dueDate: saved.dueDate,
      createdAt: saved.createdAt,
      completedAt: saved.status === 'Completed' ? new Date() : null,
    };
  }

  async findTasks(userId: number, query: any) {
    const where: any = { userId };
    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;

    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.taskRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data: data.map((t) => ({
        taskId: t.id,
        title: t.title,
        description: t.description,
        priority: t.priority,
        status: t.status,
        dueDate: t.dueDate,
        createdAt: t.createdAt,
        completedAt: t.status === 'Completed' ? t.createdAt : null,
      })),
      page,
      limit,
      total,
    };
  }

  async replaceTask(userId: number, id: number, dto: any) {
    if (!dto.title || !dto.description || !dto.priority || !dto.status || !dto.dueDate) {
      throw new BadRequestException({
        success: false,
        statusCode: 400,
        message: 'Invalid request.',
        errors: ['PUT requires title, description, priority, status, and dueDate.'],
        timestamp: new Date().toISOString(),
      });
    }

    const task = await this.taskRepository.findOne({ where: { id, userId } });
    if (!task) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Task not found.',
        errors: [`No task exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    task.title = dto.title;
    task.description = dto.description;
    task.priority = dto.priority;
    task.status = dto.status;
    task.dueDate = dto.dueDate;

    const updated = await this.taskRepository.save(task);
    return {
      taskId: updated.id,
      title: updated.title,
      description: updated.description,
      priority: updated.priority,
      status: updated.status,
      dueDate: updated.dueDate,
      createdAt: updated.createdAt,
      completedAt: updated.status === 'Completed' ? new Date() : null,
    };
  }

  async updateTask(userId: number, id: number, dto: any) {
    const task = await this.taskRepository.findOne({ where: { id, userId } });
    if (!task) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Task not found.',
        errors: [`No task exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    if (dto.priority !== undefined) task.priority = dto.priority;
    if (dto.status !== undefined) task.status = dto.status;
    if (dto.dueDate !== undefined) task.dueDate = dto.dueDate;

    const updated = await this.taskRepository.save(task);
    return {
      taskId: updated.id,
      title: updated.title,
      description: updated.description,
      priority: updated.priority,
      status: updated.status,
      dueDate: updated.dueDate,
      createdAt: updated.createdAt,
      completedAt: updated.status === 'Completed' ? new Date() : null,
    };
  }

  async removeTask(userId: number, id: number) {
    const task = await this.taskRepository.findOne({ where: { id, userId } });
    if (!task) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Task not found.',
        errors: [`No task exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }
    await this.taskRepository.delete(id);
    return; // 204 No Content
  }

  // Schedules
  async createSchedule(userId: number, dto: any) {
    const schedule = this.scheduleRepository.create({
      title: dto.title,
      activityType: dto.activityType,
      startTime: dto.startTime,
      endTime: dto.endTime,
      recurrence: dto.recurrence || 'Daily',
      userId,
    });
    const saved = await this.scheduleRepository.save(schedule);
    return {
      scheduleId: saved.id,
      title: saved.title,
      activityType: saved.activityType,
      startTime: saved.startTime,
      endTime: saved.endTime,
      recurrence: saved.recurrence,
      isActive: saved.isActive,
    };
  }

  async findSchedules(userId: number, query: any) {
    const where: any = { userId };
    if (query?.isActive !== undefined) {
      where.isActive = query.isActive === 'true' || query.isActive === true;
    }

    const page = parseInt(query?.page, 10) || 1;
    const limit = parseInt(query?.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.scheduleRepository.findAndCount({
      where,
      skip,
      take: limit,
    });

    return {
      data: data.map((s) => ({
        scheduleId: s.id,
        title: s.title,
        activityType: s.activityType,
        startTime: s.startTime,
        endTime: s.endTime,
        recurrence: s.recurrence,
        isActive: s.isActive,
      })),
      page,
      limit,
      total,
    };
  }

  // Commitments
  async createCommitment(userId: number, dto: any) {
    if (dto.taskId) {
      const task = await this.taskRepository.findOne({ where: { id: dto.taskId, userId } });
      if (!task) {
        throw new NotFoundException({
          success: false,
          statusCode: 404,
          message: 'Task not found.',
          errors: [`No task exists with ID ${dto.taskId} for this user.`],
          timestamp: new Date().toISOString(),
        });
      }
    }

    const commitment = this.commitmentRepository.create({
      scheduleId: dto.scheduleId,
      taskId: dto.taskId,
      userId,
      status: 'Active',
    });
    const saved = await this.commitmentRepository.save(commitment);
    return {
      commitmentId: saved.id,
      scheduleId: saved.scheduleId,
      taskId: saved.taskId,
      committedAt: saved.committedAt,
      status: saved.status,
    };
  }

  async findCommitments(userId: number, query: any) {
    const page = parseInt(query?.page, 10) || 1;
    const limit = parseInt(query?.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.commitmentRepository.findAndCount({
      where: { userId },
      skip,
      take: limit,
    });

    return {
      data: data.map((c) => ({
        commitmentId: c.id,
        scheduleId: c.scheduleId,
        taskId: c.taskId,
        committedAt: c.committedAt,
        status: c.status,
      })),
      page,
      limit,
      total,
    };
  }

  async updateCommitment(userId: number, id: number, dto: any) {
    const validStatuses = ['Active', 'Completed', 'Cancelled', 'active', 'completed', 'cancelled'];
    if (!dto.status || !validStatuses.includes(dto.status)) {
      throw new BadRequestException({
        success: false,
        statusCode: 400,
        message: 'Invalid request.',
        errors: ['status must be Active, Completed, or Cancelled.'],
        timestamp: new Date().toISOString(),
      });
    }

    const commitment = await this.commitmentRepository.findOne({ where: { id, userId } });
    if (!commitment) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'Commitment not found.',
        errors: [`No commitment exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    commitment.status = dto.status;
    const updated = await this.commitmentRepository.save(commitment);
    return {
      commitmentId: updated.id,
      scheduleId: updated.scheduleId,
      taskId: updated.taskId,
      committedAt: updated.committedAt,
      status: updated.status,
    };
  }
}
