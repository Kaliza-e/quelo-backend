"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TrackingGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
let TrackingGateway = TrackingGateway_1 = class TrackingGateway {
    logger = new common_1.Logger(TrackingGateway_1.name);
    server;
    handleConnection(client) {
        client.join('live-bus');
        this.logger.debug(`Tracking client connected: ${client.id}`);
    }
    handleDisconnect(client) {
        this.logger.debug(`Tracking client disconnected: ${client.id}`);
    }
    handleSubscribe(client, data) {
        if (data?.busId) {
            client.join(`bus:${data.busId}`);
            return { subscribed: true, room: `bus:${data.busId}` };
        }
        client.join('live-bus');
        return { subscribed: true, room: 'live-bus' };
    }
    handleUnsubscribe(client, data) {
        if (data?.busId) {
            client.leave(`bus:${data.busId}`);
            return { subscribed: false, room: `bus:${data.busId}` };
        }
        client.leave('live-bus');
        return { subscribed: false, room: 'live-bus' };
    }
    broadcastLocation(payload) {
        if (!this.server)
            return;
        this.server.to('live-bus').emit('bus:location', payload);
        this.server.to(`bus:${payload.busId}`).emit('bus:location', payload);
    }
};
exports.TrackingGateway = TrackingGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], TrackingGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('bus:subscribe'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], TrackingGateway.prototype, "handleSubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('bus:unsubscribe'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], TrackingGateway.prototype, "handleUnsubscribe", null);
exports.TrackingGateway = TrackingGateway = TrackingGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/ws/tracking',
        cors: { origin: '*' },
    })
], TrackingGateway);
//# sourceMappingURL=tracking.gateway.js.map