"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const database_module_1 = require("./database/database.module");
const audit_module_1 = require("./audit/audit.module");
const health_module_1 = require("./health/health.module");
const auth_module_1 = require("./auth/auth.module");
const institutions_module_1 = require("./institutions/institutions.module");
const queues_module_1 = require("./queues/queues.module");
const lost_found_module_1 = require("./lost-found/lost-found.module");
const buses_module_1 = require("./buses/buses.module");
const tracking_module_1 = require("./tracking/tracking.module");
const notifications_module_1 = require("./notifications/notifications.module");
const admin_module_1 = require("./admin/admin.module");
const uploads_module_1 = require("./uploads/uploads.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            schedule_1.ScheduleModule.forRoot(),
            database_module_1.DatabaseModule,
            audit_module_1.AuditModule,
            health_module_1.HealthModule,
            auth_module_1.AuthModule,
            institutions_module_1.InstitutionsModule,
            queues_module_1.QueuesModule,
            lost_found_module_1.LostFoundModule,
            buses_module_1.BusesModule,
            tracking_module_1.TrackingModule,
            notifications_module_1.NotificationsModule,
            admin_module_1.AdminModule,
            uploads_module_1.UploadsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map