import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import { ClientProfile } from './entities/client-profile.entity';
import { ClientNote } from './entities/client-note.entity';
import { ClientCommunication } from './entities/client-communication.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import {
    CreateClientProfileDto,
    UpdateClientProfileDto,
    CreateClientNoteDto,
    SendCommunicationDto,
} from './dto/crm.dto';

@Injectable()
export class CrmService {
    constructor(
        @InjectRepository(ClientProfile)
        private readonly profileRepo: Repository<ClientProfile>,
        @InjectRepository(ClientNote)
        private readonly noteRepo: Repository<ClientNote>,
        @InjectRepository(ClientCommunication)
        private readonly commRepo: Repository<ClientCommunication>,
        @InjectRepository(Appointment)
        private readonly appointmentRepo: Repository<Appointment>,
    ) { }

    // ============ CLIENT PROFILES ============

    async createProfile(dto: CreateClientProfileDto) {
        const profile = this.profileRepo.create(dto);
        return this.profileRepo.save(profile);
    }

    async getAllProfiles(salonId: string) {
        return this.profileRepo.find({
            where: { salonId },
            relations: ['client'],
            order: { last_visit: 'DESC' },
        });
    }

    async getProfile(id: string) {
        const profile = await this.profileRepo.findOne({
            where: { id },
            relations: ['client'],
        });
        if (!profile) throw new NotFoundException('Client profile not found');
        return profile;
    }

    async getProfileByClient(clientId: string, salonId: string) {
        return this.profileRepo.findOne({
            where: { clientId, salonId },
            relations: ['client'],
        });
    }

    async updateProfile(id: string, dto: UpdateClientProfileDto) {
        await this.profileRepo.update(id, dto);
        return this.getProfile(id);
    }

    async deleteProfile(id: string) {
        await this.profileRepo.delete(id);
        return { deleted: true };
    }

    // ============ CLIENT NOTES ============

    async addNote(dto: CreateClientNoteDto) {
        const note = this.noteRepo.create(dto);
        return this.noteRepo.save(note);
    }

    async getNotes(clientProfileId: string) {
        return this.noteRepo.find({
            where: { clientProfileId },
            relations: ['author'],
            order: { is_pinned: 'DESC', created_at: 'DESC' },
        });
    }

    async updateNote(id: string, content: string, is_pinned?: boolean) {
        const update: any = { content };
        if (is_pinned !== undefined) update.is_pinned = is_pinned;
        await this.noteRepo.update(id, update);
        return this.noteRepo.findOneBy({ id });
    }

    async deleteNote(id: string) {
        await this.noteRepo.delete(id);
        return { deleted: true };
    }

    // ============ CLIENT HISTORY ============

    async getClientHistory(clientProfileId: string) {
        const profile = await this.getProfile(clientProfileId);

        // Get all appointments
        const appointments = await this.appointmentRepo.find({
            where: { clientId: profile.clientId },
            relations: ['service', 'staff', 'salon'],
            order: { start_time: 'DESC' },
        });

        // Get communications
        const communications = await this.commRepo.find({
            where: { clientProfileId },
            order: { created_at: 'DESC' },
        });

        // Get notes
        const notes = await this.getNotes(clientProfileId);

        return {
            profile,
            appointments,
            communications,
            notes,
            stats: {
                totalVisits: profile.visit_count,
                totalSpent: profile.total_spent,
                lastVisit: profile.last_visit,
            },
        };
    }

    // ============ COMMUNICATIONS ============

    async sendCommunication(dto: SendCommunicationDto) {
        const comm = this.commRepo.create({
            ...dto,
            status: 'sent',
            sent_at: new Date(),
        });
        return this.commRepo.save(comm);
    }

    async getCommunications(clientProfileId: string) {
        return this.commRepo.find({
            where: { clientProfileId },
            order: { created_at: 'DESC' },
        });
    }

    // ============ ANALYTICS & SEGMENTS ============

    async getTopClients(salonId: string, limit = 10) {
        return this.profileRepo.find({
            where: { salonId },
            relations: ['client'],
            order: { total_spent: 'DESC' },
            take: limit,
        });
    }

    async getClientsByTag(salonId: string, tag: string) {
        const profiles = await this.profileRepo.find({
            where: { salonId },
            relations: ['client'],
        });

        return profiles.filter(p => p.tags?.includes(tag));
    }

    async getInactiveClients(salonId: string, daysSinceLastVisit = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysSinceLastVisit);

        const profiles = await this.profileRepo.find({
            where: { salonId },
            relations: ['client'],
        });

        return profiles.filter(p => {
            if (!p.last_visit) return true;
            return new Date(p.last_visit) < cutoffDate;
        });
    }

    async getBirthdaysThisMonth(salonId: string) {
        const now = new Date();
        const currentMonth = now.getMonth() + 1;

        const profiles = await this.profileRepo.find({
            where: { salonId },
            relations: ['client'],
        });

        return profiles.filter(p => {
            if (!p.date_of_birth) return false;
            const month = new Date(p.date_of_birth).getMonth() + 1;
            return month === currentMonth;
        });
    }

    // ============ UPDATE STATS (called after appointments/payments) ============

    async recordVisit(clientProfileId: string, amountSpent: number) {
        const profile = await this.getProfile(clientProfileId);

        await this.profileRepo.update(clientProfileId, {
            visit_count: profile.visit_count + 1,
            total_spent: Number(profile.total_spent) + amountSpent,
            last_visit: new Date(),
        });

        return this.getProfile(clientProfileId);
    }
}
