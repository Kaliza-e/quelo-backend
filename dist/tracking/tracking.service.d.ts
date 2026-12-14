import { PrismaService } from '../database/prisma.service';
import { UpdateBusLocationDto } from './dto/tracking.dto';
import { TrackingGateway } from './tracking.gateway';
export declare class TrackingService {
    private readonly prisma;
    private readonly gateway;
    private readonly latestCache;
    constructor(prisma: PrismaService, gateway: TrackingGateway);
    ingestLocation(dto: UpdateBusLocationDto, source?: 'gps' | 'simulator'): Promise<{
        ageSeconds: number;
        isStale: boolean;
        busId: number;
        latitude: number;
        longitude: number;
        timestamp: string;
        source: "gps" | "simulator";
    }>;
    getLatestForBus(busId: number): Promise<{
        ageSeconds: number;
        isStale: boolean;
        busId: number;
        latitude: number;
        longitude: number;
        timestamp: string;
        source: "gps" | "simulator";
    } | null>;
    getAllLive(): Promise<{
        ageSeconds: number;
        isStale: boolean;
        busId: number;
        latitude: number;
        longitude: number;
        timestamp: string;
        source: "gps" | "simulator";
    }[]>;
    private attachFreshness;
}
