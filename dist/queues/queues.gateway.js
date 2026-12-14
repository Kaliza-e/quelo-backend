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
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueuesGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
let QueuesGateway = class QueuesGateway {
    server;
    handleSubscribe(client, data) {
        if (data?.serviceId) {
            client.join(`service:${data.serviceId}`);
        }
        return { subscribed: true, serviceId: data?.serviceId };
    }
    handleUnsubscribe(client, data) {
        if (data?.serviceId) {
            client.leave(`service:${data.serviceId}`);
        }
        return { subscribed: false, serviceId: data?.serviceId };
    }
    broadcastServiceUpdate(serviceId, payload) {
        this.server?.to(`service:${serviceId}`).emit('queue:updated', payload);
    }
};
exports.QueuesGateway = QueuesGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], QueuesGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('queue:subscribe'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], QueuesGateway.prototype, "handleSubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('queue:unsubscribe'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], QueuesGateway.prototype, "handleUnsubscribe", null);
exports.QueuesGateway = QueuesGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/ws/queues',
        cors: { origin: '*' },
    })
], QueuesGateway);
//# sourceMappingURL=queues.gateway.js.map