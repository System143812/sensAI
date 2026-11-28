import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll() {
    const users = await this.userRepository.find();
    return users.map(({ passwordHash: _, ...u }) => ({
      userId: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));
  }

  async findOne(id: number, currentUserId?: number, currentUserRole?: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'User not found.',
        errors: [`No user exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    const { passwordHash: _, ...result } = user;
    return {
      userId: result.id,
      username: result.username,
      email: result.email,
      role: result.role,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  async update(id: number, updateData: Partial<User>, currentUserId: number) {
    if (id !== currentUserId) {
      throw new ForbiddenException({
        success: false,
        statusCode: 403,
        message: 'Not allowed.',
        errors: ['You can only update your own profile.'],
        timestamp: new Date().toISOString(),
      });
    }

    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'User not found.',
        errors: [`No user exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    if (updateData.email !== undefined) user.email = updateData.email;
    if (updateData.username !== undefined) user.username = updateData.username;

    const updated = await this.userRepository.save(user);
    return {
      userId: updated.id,
      username: updated.username,
      email: updated.email,
      role: updated.role,
      updatedAt: updated.updatedAt,
    };
  }

  async remove(id: number, currentUserId: number, currentUserRole: string) {
    if (id !== currentUserId && currentUserRole !== 'admin') {
      throw new ForbiddenException({
        success: false,
        statusCode: 403,
        message: 'Not allowed.',
        errors: ['You can only delete your own account.'],
        timestamp: new Date().toISOString(),
      });
    }

    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        success: false,
        statusCode: 404,
        message: 'User not found.',
        errors: [`No user exists with ID ${id}.`],
        timestamp: new Date().toISOString(),
      });
    }

    await this.userRepository.delete(id);
    return; // 204 No Content
  }
}
