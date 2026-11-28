import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Task } from '../../planner/entities/task.entity';
import { Schedule } from '../../planner/entities/schedule.entity';
import { FocusSession } from '../../focus/entities/focus-session.entity';
import { Assessment } from '../../assessments/entities/assessment.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 100 })
  username: string;

  @Column({ unique: true, length: 150 })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ default: 'learner' })
  role: string; // 'learner', 'educator', 'admin'

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Task, (task) => task.user)
  tasks: Task[];

  @OneToMany(() => Schedule, (schedule) => schedule.user)
  schedules: Schedule[];

  @OneToMany(() => FocusSession, (focusSession) => focusSession.user)
  focusSessions: FocusSession[];

  @OneToMany(() => Assessment, (assessment) => assessment.user)
  assessments: Assessment[];
}
