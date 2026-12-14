import { TrackingService } from './tracking.service';
import { UpdateBusLocationDto } from './dto/tracking.dto';
export declare class TrackingController {
    private readonly service;
    constructor(service: TrackingService);
    updateLocation(dto: UpdateBusLocationDto): Promise<{
        ageSeconds: number;
        isStale: boolean;
        busId: number;
        latitude: number;
        longitude: number;
        timestamp: string;
        source: "gps" | "simulator";
    }>;
    getBusLocation(busId: number): Promise<{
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
}
