import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Table } from './table.entity';

@Entity('floors')
export class Floor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'integer' })
  floorNumber: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @OneToMany(() => Table, table => table.floor, { cascade: true })
  tables: Table[];

  @CreateDateColumn()
  createdAt: Date;
}