import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/ws/queues',
  cors: { origin: '*' },
})
export class QueuesGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('queue:subscribe')
  handleSubscribe(@ConnectedSocket() client: Socket, @MessageBody() data: { serviceId: number }) {
    if (data?.serviceId) {
      client.join(`service:${data.serviceId}`);
    }
    return { subscribed: true, serviceId: data?.serviceId };
  }

  @SubscribeMessage('queue:unsubscribe')
  handleUnsubscribe(@ConnectedSocket() client: Socket, @MessageBody() data: { serviceId: number }) {
    if (data?.serviceId) {
      client.leave(`service:${data.serviceId}`);
    }
    return { subscribed: false, serviceId: data?.serviceId };
  }

  broadcastServiceUpdate(serviceId: number, payload: unknown) {
    this.server?.to(`service:${serviceId}`).emit('queue:updated', payload);
  }
}
