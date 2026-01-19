import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchedulingService } from './scheduling.service';
import { SchedulingController } from './scheduling.controller';
import { StaffSchedule } from './entities/staff-schedule.entity';
import { TimeSlot } from './entities/time-slot.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Service } from '../services/entities/service.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([StaffSchedule, TimeSlot, Appointment, Service]),
    ],
    controllers: [SchedulingController],
    providers: [SchedulingService],
    exports: [SchedulingService],
})
export class SchedulingModule { }
