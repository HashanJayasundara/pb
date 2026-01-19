import { IsUUID, IsInt, IsString, IsBoolean, IsOptional, Min, Max } from 'class-validator';

export class CreateStaffScheduleDto {
    @IsUUID()
    staffId: string;

    @IsUUID()
    salonId: string;

    @IsInt()
    @Min(0)
    @Max(6)
    day_of_week: number;

    @IsString()
    start_time: string; // "09:00"

    @IsString()
    end_time: string; // "17:00"

    @IsBoolean()
    @IsOptional()
    is_available?: boolean;
}
