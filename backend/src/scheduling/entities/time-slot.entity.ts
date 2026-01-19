import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Salon } from '../../salons/entities/salon.entity';

export enum SlotStatus {
    AVAILABLE = 'available',
    BOOKED = 'booked',
    BLOCKED = 'blocked',
    BREAK = 'break',
}

@Entity('time_slots')
export class TimeSlot {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @ManyToOne(() => User, { nullable: false })
    staff: User;

    @Column({ name: 'staff_id' })
    staffId: string;

    @Column({ type: 'datetime' })
    start_time: Date;

    @Column({ type: 'datetime' })
    end_time: Date;

    @Column({ type: 'varchar', default: SlotStatus.AVAILABLE })
    status: SlotStatus;

    @Column({ nullable: true })
    appointment_id: string;

    @CreateDateColumn()
    created_at: Date;
}
