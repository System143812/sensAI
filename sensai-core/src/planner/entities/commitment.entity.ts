import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('commitments')
export class Commitment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column({ nullable: true })
  scheduleId: number;

  @Column({ nullable: true })
  taskId: number;

  @CreateDateColumn()
  committedAt: Date;

  @Column({ default: 'active' })
  status: string; // active, fulfilled, broken
}
