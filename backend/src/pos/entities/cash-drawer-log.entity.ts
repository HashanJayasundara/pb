import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Salon } from '../../salons/entities/salon.entity';
import { User } from '../../users/entities/user.entity';

export enum CashDrawerAction {
    OPEN = 'open',
    CLOSE = 'close',
    CASH_IN = 'cash_in',
    CASH_OUT = 'cash_out',
    COUNT = 'count',
}

@Entity('cash_drawer_logs')
export class CashDrawerLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @ManyToOne(() => User, { nullable: false })
    user: User;

    @Column({ name: 'user_id' })
    userId: string;

    @Column({ type: 'varchar' })
    action: CashDrawerAction;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    amount: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    expected_amount: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    actual_amount: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    difference: number;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @CreateDateColumn()
    created_at: Date;
}
