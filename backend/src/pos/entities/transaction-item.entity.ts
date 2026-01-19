import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Transaction } from './transaction.entity';
import { Product } from './product.entity';
import { Service } from '../../services/entities/service.entity';

export enum ItemType {
    PRODUCT = 'product',
    SERVICE = 'service',
}

@Entity('transaction_items')
export class TransactionItem {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Transaction, (txn) => txn.items, { onDelete: 'CASCADE' })
    transaction: Transaction;

    @Column({ name: 'transaction_id' })
    transactionId: string;

    @Column({ type: 'varchar' })
    item_type: ItemType;

    @ManyToOne(() => Product, { nullable: true })
    product: Product;

    @Column({ name: 'product_id', nullable: true })
    productId: string;

    @ManyToOne(() => Service, { nullable: true })
    service: Service;

    @Column({ name: 'service_id', nullable: true })
    serviceId: string;

    @Column()
    name: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    unit_price: number;

    @Column({ default: 1 })
    quantity: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    discount: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    line_total: number;
}
