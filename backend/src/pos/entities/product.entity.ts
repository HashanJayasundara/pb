import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Salon } from '../../salons/entities/salon.entity';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @Column()
    name: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ nullable: true })
    sku: string; // Stock Keeping Unit

    @Column({ nullable: true })
    barcode: string;

    @Column()
    category: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    cost_price: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    sell_price: number;

    @Column({ default: 0 })
    stock_quantity: number;

    @Column({ default: 5 })
    low_stock_threshold: number;

    @Column({ default: true })
    is_active: boolean;

    @Column({ nullable: true })
    image_url: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
