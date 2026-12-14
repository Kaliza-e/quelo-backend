import { Module } from '@nestjs/common';
import { TrackingController } from './tracking.controller';
import { TrackingService } from './tracking.service';
import { TrackingGateway } from './tracking.gateway';
import { TrackingSimulatorService } from './tracking.scheduler';

@Module({
  controllers: [TrackingController],
  providers: [TrackingService, TrackingGateway, TrackingSimulatorService],
  exports: [TrackingService],
})
export class TrackingModule {}
