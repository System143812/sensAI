import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Intervention } from './intervention.entity';

@Entity('focus_sessions')
export class FocusSession {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.focusSessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @CreateDateColumn()
  startedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  endedAt: Date;

  @Column({ length: 150 })
  plannedActivity: string;

  @Column({ type: 'text', nullable: true })
  actualAppsJson: string;

  @Column({ default: 0 })
  distractionCount: number;

  @OneToMany(() => Intervention, (intervention) => intervention.focusSession)
  interventions: Intervention[];
}
