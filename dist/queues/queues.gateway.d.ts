import { Server, Socket } from 'socket.io';
export declare class QueuesGateway {
    server: Server;
    handleSubscribe(client: Socket, data: {
        serviceId: number;
    }): {
        subscribed: boolean;
        serviceId: number;
    };
    handleUnsubscribe(client: Socket, data: {
        serviceId: number;
    }): {
        subscribed: boolean;
        serviceId: number;
    };
    broadcastServiceUpdate(serviceId: number, payload: unknown): void;
}
