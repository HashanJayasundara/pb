import { IsUUID, IsString, IsOptional, IsDateString, IsArray, IsNumber, IsEnum } from 'class-validator';
import { CommunicationType } from '../entities/client-communication.entity';
import { NoteType } from '../entities/client-note.entity';

export class CreateClientProfileDto {
    @IsUUID()
    clientId: string;

    @IsUUID()
    salonId: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsDateString()
    @IsOptional()
    date_of_birth?: string;

    @IsString()
    @IsOptional()
    preferences?: string;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsArray()
    @IsOptional()
    tags?: string[];
}

export class UpdateClientProfileDto {
    @IsString()
    @IsOptional()
    phone?: string;

    @IsDateString()
    @IsOptional()
    date_of_birth?: string;

    @IsString()
    @IsOptional()
    preferences?: string;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsString()
    @IsOptional()
    status?: string;

    @IsArray()
    @IsOptional()
    tags?: string[];
}

export class CreateClientNoteDto {
    @IsUUID()
    clientProfileId: string;

    @IsUUID()
    @IsOptional()
    authorId?: string;

    @IsEnum(NoteType)
    type: NoteType;

    @IsString()
    content: string;

    @IsOptional()
    is_pinned?: boolean;

    @IsOptional()
    is_private?: boolean;
}

export class SendCommunicationDto {
    @IsUUID()
    clientProfileId: string;

    @IsEnum(CommunicationType)
    type: CommunicationType;

    @IsString()
    subject: string;

    @IsString()
    content: string;
}

