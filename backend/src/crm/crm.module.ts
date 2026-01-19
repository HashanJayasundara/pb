import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CrmService } from './crm.service';
import { CrmController } from './crm.controller';
import { ClientProfile } from './entities/client-profile.entity';
import { ClientNote } from './entities/client-note.entity';
import { ClientCommunication } from './entities/client-communication.entity';
import { Appointment } from '../appointments/entities/appointment.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            ClientProfile,
            ClientNote,
            ClientCommunication,
            Appointment,
        ]),
    ],
    controllers: [CrmController],
    providers: [CrmService],
    exports: [CrmService],
})
export class CrmModule { }
