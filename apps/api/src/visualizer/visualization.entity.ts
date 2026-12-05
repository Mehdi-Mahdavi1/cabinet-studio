import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type VisualizationStatus = 'queued' | 'processing' | 'done' | 'failed';

@Entity('visualizations')
export class Visualization {
  @PrimaryGeneratedColumn('uuid') id: string;

  /** Secret held by the person who created it, so results stay private without accounts. */
  @Index() @Column() accessToken: string;

  @Column({ type: 'varchar', default: 'queued' }) status: VisualizationStatus;

  @Column() kitchenKey: string;

  @Column({ type: 'varchar', nullable: true }) referenceKey: string | null;

  @Column({ type: 'varchar', nullable: true }) resultKey: string | null;

  @Column() style: string;
  @Column() finish: string;
  @Column() handle: string;

  @Column({ type: 'text', nullable: true }) notes: string | null;

  /** Optional lead info so the workshop can follow up. */
  @Column({ type: 'varchar', nullable: true }) contactName: string | null;
  @Column({ type: 'varchar', nullable: true }) contactPhone: string | null;

  @Column({ type: 'text', nullable: true }) error: string | null;

  /** 'admin' when created while logged in as admin. */
  @Column({ type: 'varchar', default: 'customer' }) source: 'customer' | 'admin';

  @CreateDateColumn() createdAt: Date;
}
