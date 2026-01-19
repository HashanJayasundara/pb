import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { ClientProfile } from './client-profile.entity';
import { User } from '../../users/entities/user.entity';

export enum NoteType {
    GENERAL = 'general',
    PREFERENCE = 'preference',
    ALLERGY = 'allergy',
    COMPLAINT = 'complaint',
    COMPLIMENT = 'compliment',
    FOLLOW_UP = 'follow_up',
}

@Entity('client_notes')
export class ClientNote {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => ClientProfile, { nullable: false })
    clientProfile: ClientProfile;

    @Column({ name: 'client_profile_id' })
    clientProfileId: string;

    @ManyToOne(() => User, { nullable: true })
    author: User;

    @Column({ name: 'author_id', nullable: true })
    authorId: string;

    @Column({ type: 'varchar', default: NoteType.GENERAL })
    type: NoteType;

    @Column({ type: 'text' })
    content: string;

    @Column({ default: false })
    is_pinned: boolean;

    @Column({ default: false })
    is_private: boolean; // only visible to author

    @CreateDateColumn()
    created_at: Date;
}
