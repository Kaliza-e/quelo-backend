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
var TrackingSimulatorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingSimulatorService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const tracking_service_1 = require("./tracking.service");
let TrackingSimulatorService = TrackingSimulatorService_1 = class TrackingSimulatorService {
    config;
    trackingService;
    logger = new common_1.Logger(TrackingSimulatorService_1.name);
    timer = null;
    step = 0;
    waypoints = [
        [-1.9441, 30.0619],
        [-1.9452, 30.0641],
        [-1.9468, 30.0665],
        [-1.9481, 30.0692],
        [-1.9465, 30.0714],
        [-1.9448, 30.0680],
    ];
    constructor(config, trackingService) {
        this.config = config;
        this.trackingService = trackingService;
    }
    onModuleInit() {
        const enabled = this.config.get('ENABLE_BUS_SIMULATOR') === 'true';
        const isProd = this.config.get('NODE_ENV') === 'production';
        if (!enabled || isProd) {
            this.logger.log('Bus location simulator is disabled.');
            return;
        }
        const intervalMs = Math.max(2000, Number(this.config.get('BUS_SIMULATOR_INTERVAL_MS') || 3000));
        this.logger.warn(`Development bus simulator enabled (interval=${intervalMs}ms). Never enable in production.`);
        this.timer = setInterval(() => {
            const [latitude, longitude] = this.waypoints[this.step % this.waypoints.length];
            this.step += 1;
            void this.trackingService.ingestLocation({ busId: 1, latitude, longitude }, 'simulator');
        }, intervalMs);
    }
    onModuleDestroy() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
};
exports.TrackingSimulatorService = TrackingSimulatorService;
exports.TrackingSimulatorService = TrackingSimulatorService = TrackingSimulatorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        tracking_service_1.TrackingService])
], TrackingSimulatorService);
//# sourceMappingURL=tracking.scheduler.js.map