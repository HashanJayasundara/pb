import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
} from '@nestjs/common';
import { CrmService } from './crm.service';
import {
    CreateClientProfileDto,
    UpdateClientProfileDto,
    CreateClientNoteDto,
    SendCommunicationDto,
} from './dto/crm.dto';

@Controller('crm')
export class CrmController {
    constructor(private readonly crmService: CrmService) { }

    // ============ CLIENT PROFILES ============

    @Post('profiles')
    createProfile(@Body() dto: CreateClientProfileDto) {
        return this.crmService.createProfile(dto);
    }

    @Get('profiles')
    getAllProfiles(@Query('salonId') salonId: string) {
        return this.crmService.getAllProfiles(salonId);
    }

    @Get('profiles/:id')
    getProfile(@Param('id') id: string) {
        return this.crmService.getProfile(id);
    }

    @Patch('profiles/:id')
    updateProfile(@Param('id') id: string, @Body() dto: UpdateClientProfileDto) {
        return this.crmService.updateProfile(id, dto);
    }

    @Delete('profiles/:id')
    deleteProfile(@Param('id') id: string) {
        return this.crmService.deleteProfile(id);
    }

    // ============ CLIENT HISTORY ============

    @Get('profiles/:id/history')
    getClientHistory(@Param('id') id: string) {
        return this.crmService.getClientHistory(id);
    }

    // ============ NOTES ============

    @Post('notes')
    addNote(@Body() dto: CreateClientNoteDto) {
        return this.crmService.addNote(dto);
    }

    @Get('notes/:profileId')
    getNotes(@Param('profileId') profileId: string) {
        return this.crmService.getNotes(profileId);
    }

    @Patch('notes/:id')
    updateNote(
        @Param('id') id: string,
        @Body() body: { content: string; is_pinned?: boolean },
    ) {
        return this.crmService.updateNote(id, body.content, body.is_pinned);
    }

    @Delete('notes/:id')
    deleteNote(@Param('id') id: string) {
        return this.crmService.deleteNote(id);
    }

    // ============ COMMUNICATIONS ============

    @Post('communications')
    sendCommunication(@Body() dto: SendCommunicationDto) {
        return this.crmService.sendCommunication(dto);
    }

    @Get('communications/:profileId')
    getCommunications(@Param('profileId') profileId: string) {
        return this.crmService.getCommunications(profileId);
    }

    // ============ ANALYTICS ============

    @Get('analytics/top-clients')
    getTopClients(@Query('salonId') salonId: string, @Query('limit') limit = 10) {
        return this.crmService.getTopClients(salonId, +limit);
    }

    @Get('analytics/by-tag')
    getClientsByTag(
        @Query('salonId') salonId: string,
        @Query('tag') tag: string,
    ) {
        return this.crmService.getClientsByTag(salonId, tag);
    }

    @Get('analytics/inactive')
    getInactiveClients(
        @Query('salonId') salonId: string,
        @Query('days') days = 30,
    ) {
        return this.crmService.getInactiveClients(salonId, +days);
    }

    @Get('analytics/birthdays')
    getBirthdaysThisMonth(@Query('salonId') salonId: string) {
        return this.crmService.getBirthdaysThisMonth(salonId);
    }
}
