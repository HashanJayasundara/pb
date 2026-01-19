import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseGuards,
} from '@nestjs/common';
import { SchedulingService } from './scheduling.service';
import { CreateStaffScheduleDto } from './dto/create-staff-schedule.dto';
import { GetAvailabilityDto } from './dto/get-availability.dto';

@Controller('scheduling')
export class SchedulingController {
    constructor(private readonly schedulingService: SchedulingService) { }

    // ============ STAFF SCHEDULE ============

    @Post('staff-schedule')
    createStaffSchedule(@Body() dto: CreateStaffScheduleDto) {
        return this.schedulingService.createStaffSchedule(dto);
    }

    @Get('staff-schedule/:staffId')
    getStaffSchedule(@Param('staffId') staffId: string) {
        return this.schedulingService.getStaffSchedule(staffId);
    }

    @Patch('staff-schedule/:id')
    updateStaffSchedule(
        @Param('id') id: string,
        @Body() dto: Partial<CreateStaffScheduleDto>,
    ) {
        return this.schedulingService.updateStaffSchedule(id, dto);
    }

    @Delete('staff-schedule/:id')
    deleteStaffSchedule(@Param('id') id: string) {
        return this.schedulingService.deleteStaffSchedule(id);
    }

    // ============ AVAILABILITY ============

    @Get('availability')
    getAvailableSlots(@Query() dto: GetAvailabilityDto) {
        return this.schedulingService.getAvailableSlots(dto);
    }

    // ============ WORKLOAD ============

    @Get('workload')
    getStaffWorkload(
        @Query('salonId') salonId: string,
        @Query('date') date: string,
    ) {
        return this.schedulingService.getStaffWorkload(salonId, date);
    }

    // ============ SMART SUGGESTION ============

    @Get('suggest-staff')
    suggestBestStaff(@Query() dto: GetAvailabilityDto) {
        return this.schedulingService.suggestBestStaff(dto);
    }
}
