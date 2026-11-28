import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FocusService } from './focus.service';
import { FocusRepository } from './focus.repository';
import { FocusController } from './focus.controller';
import { FocusSession } from './entities/focus-session.entity';
import { Intervention } from './entities/intervention.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FocusSession, Intervention])],
  controllers: [FocusController],
  providers: [FocusService, FocusRepository],
  exports: [FocusService, FocusRepository],
})
export class FocusModule {}
