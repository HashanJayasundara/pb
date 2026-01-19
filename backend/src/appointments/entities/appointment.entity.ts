import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Salon } from '../../salons/entities/salon.entity';
import { User } from '../../users/entities/user.entity';
import { Service } from '../../services/entities/service.entity';

export enum AppointmentStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    NO_SHOW = 'no_show',
}

@Entity('appointments')
export class Appointment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @ManyToOne(() => User, { nullable: true })
    client: User;

    @Column({ name: 'client_id', nullable: true })
    clientId: string;

    @Column({ nullable: true })
    client_name: string; // For walk-ins or guests

    @Column({ nullable: true })
    client_email: string;

    @Column({ nullable: true })
    client_phone: string;

    // Staff relationship - assuming User entity is also staff for now, 
    // but ideally should be separate Staff entity. User schema says Staff is User.
    @ManyToOne(() => User, { nullable: true })
    staff: User;

    @Column({ name: 'staff_id', nullable: true })
    staffId: string;

    @ManyToOne(() => Service, { nullable: true })
    service: Service;

    @Column({ name: 'service_id', nullable: true })
    serviceId: string;

    @Column()
    start_time: Date;

    @Column()
    end_time: Date;

    @Column({
        type: 'simple-enum',
        enum: AppointmentStatus,
        default: AppointmentStatus.PENDING,
    })
    status: AppointmentStatus;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @CreateDateColumn()
    created_at: Date;
}
