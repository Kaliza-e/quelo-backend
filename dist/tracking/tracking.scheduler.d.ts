import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TrackingService } from './tracking.service';
export declare class TrackingSimulatorService implements OnModuleInit, OnModuleDestroy {
    private readonly config;
    private readonly trackingService;
    private readonly logger;
    private timer;
    private step;
    private readonly waypoints;
    constructor(config: ConfigService, trackingService: TrackingService);
    onModuleInit(): void;
    onModuleDestroy(): void;
}
