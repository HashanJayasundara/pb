import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Salon } from '../../salons/entities/salon.entity';

@Entity('client_profiles')
export class ClientProfile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: false })
    client: User;

    @Column({ name: 'client_id' })
    clientId: string;

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ type: 'date', nullable: true })
    date_of_birth: Date;

    @Column({ type: 'text', nullable: true })
    preferences: string; // JSON string: {"preferredStaff": "...", "allergies": "..."}

    @Column({ type: 'text', nullable: true })
    notes: string;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    total_spent: number;

    @Column({ default: 0 })
    visit_count: number;

    @Column({ type: 'date', nullable: true })
    last_visit: Date;

    @Column({ default: 'active' })
    status: string; // active, inactive, vip

    @Column({ type: 'simple-array', nullable: true })
    tags: string[]; // e.g., ["loyal", "referrer", "new"]

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
