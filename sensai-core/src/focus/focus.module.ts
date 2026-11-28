import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FocusService } from './focus.service';
import { FocusController } from './focus.controller';
import { FocusSession } from './entities/focus-session.entity';
import { Intervention } from './entities/intervention.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FocusSession, Intervention])],
  controllers: [FocusController],
  providers: [FocusService],
  exports: [FocusService],
})
export class FocusModule {}
