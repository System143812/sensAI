import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('assessments')
export class Assessment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.assessments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ length: 150 })
  topic: string;

  @Column({ type: 'text' })
  questionsJson: string;

  @Column({ type: 'text', nullable: true })
  answersJson: string;

  @Column({ type: 'float', nullable: true })
  score: number;

  @CreateDateColumn()
  completedAt: Date;

  @Column({ default: true })
  wasIndependent: boolean;
}
