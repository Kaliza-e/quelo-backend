import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { AuditModule } from './audit/audit.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { InstitutionsModule } from './institutions/institutions.module';
import { QueuesModule } from './queues/queues.module';
import { LostFoundModule } from './lost-found/lost-found.module';
import { BusesModule } from './buses/buses.module';
import { TrackingModule } from './tracking/tracking.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuditModule,
    HealthModule,
    AuthModule,
    InstitutionsModule,
    QueuesModule,
    LostFoundModule,
    BusesModule,
    TrackingModule,
    NotificationsModule,
    AdminModule,
    UploadsModule,
  ],
})
export class AppModule {}
