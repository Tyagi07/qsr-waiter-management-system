import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Waiter } from './waiter.entity';

@Entity('qr_tokens')
export class QRToken {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'text', unique: true})
    token: string;

    @ManyToOne(()=> Waiter)
    waiter: Waiter;

    @Column({ type: 'timestamp' })
    expiresAt: Date;

    @Column({ type: 'boolean', default: false })
    isUsed: boolean;

    @Column({ type: 'timestamp', nullable: true })
    usedAt: Date;

    @CreateDateColumn()
    createdAt: Date;
}