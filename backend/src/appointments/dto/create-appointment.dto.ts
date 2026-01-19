import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, IsEmail } from 'class-validator';

export class CreateAppointmentDto {
    @IsUUID()
    @IsNotEmpty()
    salonId: string;

    @IsUUID()
    @IsNotEmpty()
    serviceId: string;

    @IsUUID()
    @IsOptional()
    staffId?: string;

    @IsDateString()
    @IsNotEmpty()
    start_time: string; // ISO 8601

    // Client info (for walk-ins or unauthenticated)
    @IsString()
    @IsOptional()
    client_name?: string;

    @IsEmail()
    @IsOptional()
    client_email?: string;

    @IsString()
    @IsOptional()
    client_phone?: string;

    @IsUUID()
    @IsOptional()
    clientId?: string; // If registered user

    @IsString()
    @IsOptional()
    notes?: string;
}
