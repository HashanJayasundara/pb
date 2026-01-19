import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Salon } from '../../salons/entities/salon.entity';

@Entity('services')
export class Service {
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

    @Column()
    duration_minutes: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    price: number;

    @Column({ default: 'USD' })
    currency: string;

    @Column({ nullable: true })
    category: string;

    @CreateDateColumn()
    created_at: Date;
}
