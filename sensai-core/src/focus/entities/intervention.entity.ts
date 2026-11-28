import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { FocusSession } from './focus-session.entity';

@Entity('interventions')
export class Intervention {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  focusSessionId: number;

  @ManyToOne(() => FocusSession, (session) => session.interventions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'focusSessionId' })
  focusSession: FocusSession;

  @Column({ length: 50 })
  type: string; // reminder, nudge

  @Column({ type: 'text' })
  message: string;

  @CreateDateColumn()
  deliveredAt: Date;

  @Column({ length: 100, nullable: true })
  userResponse: string;

  @Column({ default: false })
  wasEffective: boolean;
}
