import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Salon } from '../../salons/entities/salon.entity';
import { User } from '../../users/entities/user.entity';
import { TransactionItem } from './transaction-item.entity';

export enum TransactionType {
    SALE = 'sale',
    REFUND = 'refund',
    VOID = 'void',
}

export enum PaymentMethod {
    CASH = 'cash',
    CARD = 'card',
    ONLINE = 'online',
    SPLIT = 'split',
}

export enum TransactionStatus {
    PENDING = 'pending',
    COMPLETED = 'completed',
    REFUNDED = 'refunded',
    VOIDED = 'voided',
}

@Entity('transactions')
export class Transaction {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    transaction_number: string; // e.g., "TXN-20260120-001"

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @ManyToOne(() => User, { nullable: true })
    client: User;

    @Column({ name: 'client_id', nullable: true })
    clientId: string;

    @ManyToOne(() => User, { nullable: false })
    cashier: User;

    @Column({ name: 'cashier_id' })
    cashierId: string;

    @Column({ type: 'varchar', default: TransactionType.SALE })
    type: TransactionType;

    @Column({ type: 'varchar', default: TransactionStatus.PENDING })
    status: TransactionStatus;

    @OneToMany(() => TransactionItem, (item) => item.transaction, { cascade: true })
    items: TransactionItem[];

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    subtotal: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    tax_amount: number;

    @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
    tax_rate: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    discount_amount: number;

    @Column({ nullable: true })
    discount_reason: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    total_amount: number;

    @Column({ type: 'varchar', default: PaymentMethod.CASH })
    payment_method: PaymentMethod;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    amount_paid: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    change_given: number;

    @Column({ nullable: true })
    appointment_id: string;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @CreateDateColumn()
    created_at: Date;
}
