import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersRepository: UsersRepository,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existing = await this.usersRepository.findByEmailOrUsername(
      registerDto.email,
      registerDto.username,
    );
    if (existing) {
      throw new ConflictException({
        success: false,
        statusCode: 409,
        message: 'Email already registered.',
        errors: [`An account with ${registerDto.email} or username already exists.`],
        timestamp: new Date().toISOString(),
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(registerDto.password, salt);

    const user = this.usersRepository.create({
      username: registerDto.username,
      email: registerDto.email,
      passwordHash,
      role: 'Learner',
    });

    const saved = await this.usersRepository.save(user);
    return {
      userId: saved.id,
      username: saved.username,
      email: saved.email,
      role: saved.role,
      createdAt: saved.createdAt,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersRepository.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    };
  }

  async validateUser(userId: number) {
    const user = await this.usersRepository.findById(userId);
    if (!user) return null;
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
}
