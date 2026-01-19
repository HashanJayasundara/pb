import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('salons')
export class Salon {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ type: 'text', nullable: true })
    address: string;

    @Column({ default: 'UTC' })
    timezone: string;

    @ManyToOne(() => User, (user) => user.owned_salons)
    owner: User;

    @Column({ name: 'owner_user_id' })
    ownerId: string;

    @Column({ type: 'simple-json', nullable: true })
    settings: Record<string, any>;

    @CreateDateColumn()
    created_at: Date;
}
