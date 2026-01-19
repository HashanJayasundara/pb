import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Salon } from '../../salons/entities/salon.entity';

@Entity('staff_schedules')
export class StaffSchedule {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: false })
    staff: User;

    @Column({ name: 'staff_id' })
    staffId: string;

    @ManyToOne(() => Salon, { nullable: false })
    salon: Salon;

    @Column({ name: 'salon_id' })
    salonId: string;

    @Column({ type: 'integer' })
    day_of_week: number; // 0 = Sunday, 1 = Monday, etc.

    @Column({ type: 'time' })
    start_time: string; // e.g., "09:00"

    @Column({ type: 'time' })
    end_time: string; // e.g., "17:00"

    @Column({ default: true })
    is_available: boolean;

    @CreateDateColumn()
    created_at: Date;
}
