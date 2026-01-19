import { IsUUID, IsDateString, IsOptional, IsInt, Min } from 'class-validator';

export class GetAvailabilityDto {
    @IsUUID()
    salonId: string;

    @IsUUID()
    @IsOptional()
    staffId?: string;

    @IsUUID()
    @IsOptional()
    serviceId?: string;

    @IsDateString()
    date: string; // "2026-01-20"

    @IsInt()
    @Min(15)
    @IsOptional()
    duration_minutes?: number; // defaults to service duration
}
