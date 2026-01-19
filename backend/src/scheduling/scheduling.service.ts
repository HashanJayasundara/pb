import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan } from 'typeorm';
import { StaffSchedule } from './entities/staff-schedule.entity';
import { TimeSlot, SlotStatus } from './entities/time-slot.entity';
import { CreateStaffScheduleDto } from './dto/create-staff-schedule.dto';
import { GetAvailabilityDto } from './dto/get-availability.dto';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Service } from '../services/entities/service.entity';

@Injectable()
export class SchedulingService {
    constructor(
        @InjectRepository(StaffSchedule)
        private readonly scheduleRepo: Repository<StaffSchedule>,
        @InjectRepository(TimeSlot)
        private readonly slotRepo: Repository<TimeSlot>,
        @InjectRepository(Appointment)
        private readonly appointmentRepo: Repository<Appointment>,
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,
    ) { }

    // ============ STAFF SCHEDULE MANAGEMENT ============

    async createStaffSchedule(dto: CreateStaffScheduleDto) {
        const schedule = this.scheduleRepo.create(dto);
        return this.scheduleRepo.save(schedule);
    }

    async getStaffSchedule(staffId: string) {
        return this.scheduleRepo.find({
            where: { staffId },
            order: { day_of_week: 'ASC' },
        });
    }

    async updateStaffSchedule(id: string, dto: Partial<CreateStaffScheduleDto>) {
        await this.scheduleRepo.update(id, dto);
        return this.scheduleRepo.findOneBy({ id });
    }

    async deleteStaffSchedule(id: string) {
        await this.scheduleRepo.delete(id);
        return { deleted: true };
    }

    // ============ SMART AVAILABILITY ============

    async getAvailableSlots(dto: GetAvailabilityDto) {
        const { salonId, staffId, serviceId, date } = dto;

        // Get service duration
        let durationMinutes = dto.duration_minutes || 60;
        if (serviceId) {
            const service = await this.serviceRepo.findOneBy({ id: serviceId });
            if (service) durationMinutes = service.duration_minutes;
        }

        const targetDate = new Date(date);
        const dayOfWeek = targetDate.getDay();

        // Get all staff schedules for this day
        const scheduleQuery: any = { salonId, day_of_week: dayOfWeek, is_available: true };
        if (staffId) scheduleQuery.staffId = staffId;

        const schedules = await this.scheduleRepo.find({
            where: scheduleQuery,
            relations: ['staff'],
        });

        if (schedules.length === 0) {
            return [];
        }

        const availableSlots: Array<{
            staffId: string;
            staffName: string;
            startTime: string;
            endTime: string;
        }> = [];

        // For each staff member
        for (const schedule of schedules) {
            const slots = await this.generateSlotsForStaff(
                schedule,
                targetDate,
                durationMinutes,
            );
            availableSlots.push(...slots);
        }

        // Sort by time, then by staff
        return availableSlots.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }

    private async generateSlotsForStaff(
        schedule: StaffSchedule,
        targetDate: Date,
        durationMinutes: number,
    ) {
        const slots: Array<{
            staffId: string;
            staffName: string;
            startTime: string;
            endTime: string;
        }> = [];

        // Parse working hours
        const [startHour, startMin] = schedule.start_time.split(':').map(Number);
        const [endHour, endMin] = schedule.end_time.split(':').map(Number);

        const workStart = new Date(targetDate);
        workStart.setHours(startHour, startMin, 0, 0);

        const workEnd = new Date(targetDate);
        workEnd.setHours(endHour, endMin, 0, 0);

        // Get existing appointments for this staff on this day
        const dayStart = new Date(targetDate);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(targetDate);
        dayEnd.setHours(23, 59, 59, 999);

        const existingAppointments = await this.appointmentRepo.find({
            where: {
                staffId: schedule.staffId,
                start_time: Between(dayStart, dayEnd),
            },
            order: { start_time: 'ASC' },
        });

        // Generate slots in 15-minute increments
        let currentTime = new Date(workStart);
        const slotIncrement = 15; // minutes

        while (currentTime < workEnd) {
            const slotEnd = new Date(currentTime.getTime() + durationMinutes * 60000);

            // Check if slot fits within working hours
            if (slotEnd > workEnd) break;

            // Check for conflicts with existing appointments
            const hasConflict = existingAppointments.some(appt => {
                const apptStart = new Date(appt.start_time);
                const apptEnd = new Date(appt.end_time);
                return currentTime < apptEnd && slotEnd > apptStart;
            });

            if (!hasConflict) {
                slots.push({
                    staffId: schedule.staffId,
                    staffName: schedule.staff?.full_name || 'Staff',
                    startTime: currentTime.toISOString(),
                    endTime: slotEnd.toISOString(),
                });
            }

            // Move to next slot
            currentTime = new Date(currentTime.getTime() + slotIncrement * 60000);
        }

        return slots;
    }

    // ============ STAFF WORKLOAD BALANCING ============

    async getStaffWorkload(salonId: string, date: string) {
        const targetDate = new Date(date);
        const dayStart = new Date(targetDate);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(targetDate);
        dayEnd.setHours(23, 59, 59, 999);

        // Get all appointments for the salon on this day
        const appointments = await this.appointmentRepo.find({
            where: {
                salonId,
                start_time: Between(dayStart, dayEnd),
            },
            relations: ['staff', 'service'],
        });

        // Group by staff
        const workloadMap = new Map<string, {
            staffId: string;
            staffName: string;
            appointmentCount: number;
            totalMinutes: number;
            appointments: any[];
        }>();

        for (const appt of appointments) {
            const staffId = appt.staffId;
            if (!workloadMap.has(staffId)) {
                workloadMap.set(staffId, {
                    staffId,
                    staffName: appt.staff?.full_name || 'Unknown',
                    appointmentCount: 0,
                    totalMinutes: 0,
                    appointments: [],
                });
            }

            const entry = workloadMap.get(staffId)!;
            entry.appointmentCount++;

            const duration = appt.service?.duration_minutes || 60;
            entry.totalMinutes += duration;
            entry.appointments.push({
                id: appt.id,
                startTime: appt.start_time,
                serviceName: appt.service?.name || 'Service',
            });
        }

        return Array.from(workloadMap.values()).sort(
            (a, b) => b.totalMinutes - a.totalMinutes
        );
    }

    // ============ SMART STAFF SUGGESTION ============

    async suggestBestStaff(dto: GetAvailabilityDto) {
        const availableSlots = await this.getAvailableSlots(dto);

        if (availableSlots.length === 0) {
            return { suggestion: null, reason: 'No available slots' };
        }

        // Get workload for all staff
        const workload = await this.getStaffWorkload(dto.salonId, dto.date);

        // Find staff with least workload who has availability
        const staffWithSlots = new Set(availableSlots.map(s => s.staffId));

        let bestStaff = null;
        let minWorkload = Infinity;

        for (const staffId of staffWithSlots) {
            const load = workload.find(w => w.staffId === staffId);
            const currentLoad = load?.totalMinutes || 0;

            if (currentLoad < minWorkload) {
                minWorkload = currentLoad;
                bestStaff = staffId;
            }
        }

        if (!bestStaff) {
            return { suggestion: null, reason: 'No staff available' };
        }

        const staffSlots = availableSlots.filter(s => s.staffId === bestStaff);

        return {
            suggestion: {
                staffId: bestStaff,
                staffName: staffSlots[0]?.staffName,
                availableSlots: staffSlots,
                currentWorkloadMinutes: minWorkload,
            },
            reason: 'Selected based on workload balancing',
        };
    }
}
