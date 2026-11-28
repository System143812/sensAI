import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LearningProgressService } from './learning-progress.service';
import { LearningProgressRepository } from './learning-progress.repository';
import { LearningProgressController } from './learning-progress.controller';
import { LearningProgress } from './entities/learning-progress.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LearningProgress])],
  controllers: [LearningProgressController],
  providers: [LearningProgressService, LearningProgressRepository],
  exports: [LearningProgressService, LearningProgressRepository],
})
export class LearningProgressModule {}
