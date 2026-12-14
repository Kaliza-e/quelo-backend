import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { UpdateBusLocationDto } from './dto/tracking.dto';
import { BusLocationPayload, TrackingGateway } from './tracking.gateway';

const STALE_THRESHOLD_SECONDS = 120;

@Injectable()
export class TrackingService {
  private readonly latestCache = new Map<number, BusLocationPayload>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: TrackingGateway,
  ) {}

  async ingestLocation(dto: UpdateBusLocationDto, source: 'gps' | 'simulator' = 'gps') {
    const now = new Date();
    const payload: BusLocationPayload = {
      busId: dto.busId,
      latitude: dto.latitude,
      longitude: dto.longitude,
      timestamp: now.toISOString(),
      source,
    };

    // Persist real GPS updates to PostgreSQL tracking table
    if (source === 'gps') {
      try {
        await this.prisma.tracking.create({
          data: {
            bus_id: BigInt(dto.busId),
            latitude: dto.latitude,
            longitude: dto.longitude,
            timestamp: now,
          },
        });
      } catch {
        // If bus_id FK doesn't exist yet in buses table, still cache & broadcast cleanly
      }
    }

    this.latestCache.set(dto.busId, payload);
    this.gateway.broadcastLocation(payload);
    return this.attachFreshness(payload);
  }

  async getLatestForBus(busId: number) {
    const cached = this.latestCache.get(busId);
    if (cached) {
      return this.attachFreshness(cached);
    }

    const row = await this.prisma.tracking.findFirst({
      where: { bus_id: BigInt(busId) },
      orderBy: { timestamp: 'desc' },
    });
    if (!row) return null;

    const payload: BusLocationPayload = {
      busId,
      latitude: row.latitude ?? 0,
      longitude: row.longitude ?? 0,
      timestamp: (row.timestamp || new Date()).toISOString(),
      source: 'gps',
    };
    return this.attachFreshness(payload);
  }

  async getAllLive() {
    return Array.from(this.latestCache.values()).map((p) => this.attachFreshness(p));
  }

  private attachFreshness(payload: BusLocationPayload) {
    const ageSeconds = Math.max(0, Math.floor((Date.now() - new Date(payload.timestamp).getTime()) / 1000));
    return {
      ...payload,
      ageSeconds,
      isStale: ageSeconds > STALE_THRESHOLD_SECONDS,
    };
  }
}
