import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

export interface BusLocationPayload {
  busId: number;
  latitude: number;
  longitude: number;
  timestamp: string;
  source: 'gps' | 'simulator';
}

@WebSocketGateway({
  namespace: '/ws/tracking',
  cors: { origin: '*' },
})
export class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(TrackingGateway.name);

  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    // Automatically join the global live-bus room (equivalent to /topic/live-bus)
    client.join('live-bus');
    this.logger.debug(`Tracking client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Tracking client disconnected: ${client.id}`);
  }

  @SubscribeMessage('bus:subscribe')
  handleSubscribe(@ConnectedSocket() client: Socket, @MessageBody() data?: { busId?: number }) {
    if (data?.busId) {
      client.join(`bus:${data.busId}`);
      return { subscribed: true, room: `bus:${data.busId}` };
    }
    client.join('live-bus');
    return { subscribed: true, room: 'live-bus' };
  }

  @SubscribeMessage('bus:unsubscribe')
  handleUnsubscribe(@ConnectedSocket() client: Socket, @MessageBody() data?: { busId?: number }) {
    if (data?.busId) {
      client.leave(`bus:${data.busId}`);
      return { subscribed: false, room: `bus:${data.busId}` };
    }
    client.leave('live-bus');
    return { subscribed: false, room: 'live-bus' };
  }

  broadcastLocation(payload: BusLocationPayload) {
    if (!this.server) return;
    this.server.to('live-bus').emit('bus:location', payload);
    this.server.to(`bus:${payload.busId}`).emit('bus:location', payload);
  }
}
