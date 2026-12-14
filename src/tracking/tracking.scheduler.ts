import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TrackingService } from './tracking.service';

/**
 * Development-only smooth bus movement simulator.
 * Strictly disabled in production (ENABLE_BUS_SIMULATOR must be 'true' AND NODE_ENV !== 'production').
 */
@Injectable()
export class TrackingSimulatorService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TrackingSimulatorService.name);
  private timer: NodeJS.Timeout | null = null;
  private step = 0;

  // Smooth waypoint loop (avoids the random coordinate jumps from the legacy Java simulator)
  private readonly waypoints: Array<[number, number]> = [
    [-1.9441, 30.0619],
    [-1.9452, 30.0641],
    [-1.9468, 30.0665],
    [-1.9481, 30.0692],
    [-1.9465, 30.0714],
    [-1.9448, 30.0680],
  ];

  constructor(
    private readonly config: ConfigService,
    private readonly trackingService: TrackingService,
  ) {}

  onModuleInit() {
    const enabled = this.config.get<string>('ENABLE_BUS_SIMULATOR') === 'true';
    const isProd = this.config.get<string>('NODE_ENV') === 'production';

    if (!enabled || isProd) {
      this.logger.log('Bus location simulator is disabled.');
      return;
    }

    const intervalMs = Math.max(2000, Number(this.config.get<string>('BUS_SIMULATOR_INTERVAL_MS') || 3000));
    this.logger.warn(`Development bus simulator enabled (interval=${intervalMs}ms). Never enable in production.`);

    this.timer = setInterval(() => {
      const [latitude, longitude] = this.waypoints[this.step % this.waypoints.length];
      this.step += 1;
      void this.trackingService.ingestLocation({ busId: 1, latitude, longitude }, 'simulator');
    }, intervalMs);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
