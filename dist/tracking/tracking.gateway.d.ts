import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export interface BusLocationPayload {
    busId: number;
    latitude: number;
    longitude: number;
    timestamp: string;
    source: 'gps' | 'simulator';
}
export declare class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly logger;
    server: Server;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleSubscribe(client: Socket, data?: {
        busId?: number;
    }): {
        subscribed: boolean;
        room: string;
    };
    handleUnsubscribe(client: Socket, data?: {
        busId?: number;
    }): {
        subscribed: boolean;
        room: string;
    };
    broadcastLocation(payload: BusLocationPayload): void;
}
