import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('learning_progress')
export class LearningProgress {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ length: 150 })
  topic: string;

  @Column({ default: 1 })
  masteryLevel: number;

  @UpdateDateColumn()
  lastAssessed: Date;

  @Column({ default: 0 })
  hintsUsed: number;

  @Column({ default: 0 })
  independentSuccessCount: number;
}
