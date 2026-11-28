import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PlannerModule } from './planner/planner.module';
import { FocusModule } from './focus/focus.module';
import { AssessmentsModule } from './assessments/assessments.module';
import { ConversationsModule } from './conversations/conversations.module';
import { LearningProgressModule } from './learning-progress/learning-progress.module';

import { User } from './users/entities/user.entity';
import { Task } from './planner/entities/task.entity';
import { Schedule } from './planner/entities/schedule.entity';
import { Commitment } from './planner/entities/commitment.entity';
import { FocusSession } from './focus/entities/focus-session.entity';
import { Intervention } from './focus/entities/intervention.entity';
import { Assessment } from './assessments/entities/assessment.entity';
import { Conversation } from './conversations/entities/conversation.entity';
import { Message } from './conversations/entities/message.entity';
import { LearningProgress } from './learning-progress/entities/learning-progress.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const isTest = process.env.NODE_ENV === 'test' || configService.get<string>('DB_TYPE') === 'sqlite';
        if (isTest) {
          return {
            type: 'sqlite' as const,
            database: configService.get<string>('DB_NAME', ':memory:'),
            entities: [
              User,
              Task,
              Schedule,
              Commitment,
              FocusSession,
              Intervention,
              Assessment,
              Conversation,
              Message,
              LearningProgress,
            ],
            synchronize: true,
          };
        }
        return {
          type: 'mysql' as const,
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: configService.get<number>('DB_PORT', 3306),
          username: configService.get<string>('DB_USER', 'root'),
          password: configService.get<string>('DB_PASSWORD', ''),
          database: configService.get<string>('DB_NAME', 'sensai_db'),
          entities: [
            User,
            Task,
            Schedule,
            Commitment,
            FocusSession,
            Intervention,
            Assessment,
            Conversation,
            Message,
            LearningProgress,
          ],
          synchronize: true,
        };
      },
    }),
    AuthModule,
    UsersModule,
    PlannerModule,
    FocusModule,
    AssessmentsModule,
    ConversationsModule,
    LearningProgressModule,
  ],
})
export class AppModule {}
