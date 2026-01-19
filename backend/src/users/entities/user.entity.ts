import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Salon } from '../../salons/entities/salon.entity';

export enum UserRole {
    OWNER = 'owner',
    MANAGER = 'manager',
    STAFF = 'staff',
    CLIENT = 'client',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    phone: string;

    @Column()
    password_hash: string;

    @Column({ nullable: true })
    full_name: string;

    @Column({
        type: 'simple-enum',
        enum: UserRole,
        default: UserRole.CLIENT,
    })
    role: UserRole;

    @OneToMany(() => Salon, (salon) => salon.owner)
    owned_salons: Salon[];

    @Column({ type: 'simple-json', nullable: true })
    metadata: Record<string, any>;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
