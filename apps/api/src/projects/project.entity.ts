import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ unique: true }) slug: string;

  @Column() title: string;

  @Column({ type: 'text' }) description: string;

  @Column({ type: 'varchar', nullable: true }) city: string | null;

  /** e.g. "ال‌شکل"، "خطی"، "جزیره‌دار" */
  @Column({ type: 'varchar', nullable: true }) layout: string | null;

  /** e.g. "ام‌دی‌اف هایگلاس"، "روکش چوب"، "ممبران" */
  @Column({ type: 'varchar', nullable: true }) material: string | null;

  @Column() imageKey: string;

  @Column({ type: 'int', default: 0 }) imageWidth: number;

  @Column({ type: 'int', default: 0 }) imageHeight: number;

  @CreateDateColumn() createdAt: Date;
}
