import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ unique: true }) email: string;

  @Column() passwordHash: string;

  @Column({ type: 'varchar', default: 'admin' }) role: 'admin';

  @CreateDateColumn() createdAt: Date;
}
