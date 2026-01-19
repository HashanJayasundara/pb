import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';

// Core Entities
import { User } from './users/entities/user.entity';
import { Salon } from './salons/entities/salon.entity';
import { Service } from './services/entities/service.entity';
import { Appointment } from './appointments/entities/appointment.entity';

// Scheduling Entities
import { StaffSchedule } from './scheduling/entities/staff-schedule.entity';
import { TimeSlot } from './scheduling/entities/time-slot.entity';

// CRM Entities
import { ClientProfile } from './crm/entities/client-profile.entity';
import { ClientNote } from './crm/entities/client-note.entity';
import { ClientCommunication } from './crm/entities/client-communication.entity';

// POS Entities
import { Product } from './pos/entities/product.entity';
import { Transaction } from './pos/entities/transaction.entity';
import { TransactionItem } from './pos/entities/transaction-item.entity';
import { CashDrawerLog } from './pos/entities/cash-drawer-log.entity';

// Modules
import { UsersModule } from './users/users.module';
import { SalonsModule } from './salons/salons.module';
import { ServicesModule } from './services/services.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuthModule } from './auth/auth.module';
import { SchedulingModule } from './scheduling/scheduling.module';
import { CrmModule } from './crm/crm.module';
import { PosModule } from './pos/pos.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'better-sqlite3',
                database: 'pos_db.sqlite',
                entities: [
                    // Core
                    User, Salon, Service, Appointment,
                    // Scheduling
                    StaffSchedule, TimeSlot,
                    // CRM
                    ClientProfile, ClientNote, ClientCommunication,
                    // POS
                    Product, Transaction, TransactionItem, CashDrawerLog,
                ],
                synchronize: true, // Auto-create tables
            }),
            inject: [ConfigService],
        }),
        // Core Modules
        UsersModule,
        SalonsModule,
        ServicesModule,
        AppointmentsModule,
        AuthModule,
        // New Feature Modules
        SchedulingModule,
        CrmModule,
        PosModule,
    ],
    controllers: [AppController],
    providers: [],
})
export class AppModule { }
