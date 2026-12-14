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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const tracking_gateway_1 = require("./tracking.gateway");
const STALE_THRESHOLD_SECONDS = 120;
let TrackingService = class TrackingService {
    prisma;
    gateway;
    latestCache = new Map();
    constructor(prisma, gateway) {
        this.prisma = prisma;
        this.gateway = gateway;
    }
    async ingestLocation(dto, source = 'gps') {
        const now = new Date();
        const payload = {
            busId: dto.busId,
            latitude: dto.latitude,
            longitude: dto.longitude,
            timestamp: now.toISOString(),
            source,
        };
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
            }
            catch {
            }
        }
        this.latestCache.set(dto.busId, payload);
        this.gateway.broadcastLocation(payload);
        return this.attachFreshness(payload);
    }
    async getLatestForBus(busId) {
        const cached = this.latestCache.get(busId);
        if (cached) {
            return this.attachFreshness(cached);
        }
        const row = await this.prisma.tracking.findFirst({
            where: { bus_id: BigInt(busId) },
            orderBy: { timestamp: 'desc' },
        });
        if (!row)
            return null;
        const payload = {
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
    attachFreshness(payload) {
        const ageSeconds = Math.max(0, Math.floor((Date.now() - new Date(payload.timestamp).getTime()) / 1000));
        return {
            ...payload,
            ageSeconds,
            isStale: ageSeconds > STALE_THRESHOLD_SECONDS,
        };
    }
};
exports.TrackingService = TrackingService;
exports.TrackingService = TrackingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        tracking_gateway_1.TrackingGateway])
], TrackingService);
//# sourceMappingURL=tracking.service.js.map