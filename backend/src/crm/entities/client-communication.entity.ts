import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { ClientProfile } from './client-profile.entity';

export enum CommunicationType {
    EMAIL = 'email',
    SMS = 'sms',
    CALL = 'call',
    IN_PERSON = 'in_person',
}

@Entity('client_communications')
export class ClientCommunication {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => ClientProfile, { nullable: false })
    clientProfile: ClientProfile;

    @Column({ name: 'client_profile_id' })
    clientProfileId: string;

    @Column({ type: 'varchar' })
    type: CommunicationType;

    @Column()
    subject: string;

    @Column({ type: 'text' })
    content: string;

    @Column({ default: 'sent' })
    status: string; // sent, delivered, read, failed

    @Column({ type: 'datetime', nullable: true })
    sent_at: Date;

    @CreateDateColumn()
    created_at: Date;
}
