import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Floor } from './floor.entity';
import { Waiter } from './waiter.entity';
import { Order } from './order.entity';

@Entity('tables')
export class Table {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  tableNumber: string;

  @Column({ type: 'integer' })
  capacity: number;

  @Column({ type: 'varchar', length: 50, default: 'vacant' })
  status: 'vacant' | 'occupied' | 'reserved';

  @ManyToOne(() => Floor, floor => floor.tables, { eager: true })
  floor: Floor;

  @ManyToOne(() => Waiter, waiter => waiter.assignedTables, { nullable: true, eager: true })
  assignedWaiter: Waiter | null;

  @OneToMany(() => Order, order => order.table)
  orders: Order[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}