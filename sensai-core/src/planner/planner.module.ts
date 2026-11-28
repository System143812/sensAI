import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlannerService } from './planner.service';
import { PlannerController } from './planner.controller';
import { Task } from './entities/task.entity';
import { Schedule } from './entities/schedule.entity';
import { Commitment } from './entities/commitment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Task, Schedule, Commitment])],
  controllers: [PlannerController],
  providers: [PlannerService],
  exports: [PlannerService],
})
export class PlannerModule {}
