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
exports.BusesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
function serializeBus(b) {
    return {
        id: Number(b.id),
        plateNumber: b.plate_number,
        capacity: b.capacity,
        status: b.status,
        busType: b.bus_type,
        driverId: b.driver_id ? Number(b.driver_id) : null,
        busCompanyId: b.bus_company_id ? Number(b.bus_company_id) : null,
    };
}
let BusesService = class BusesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        const rows = await this.prisma.buses.findMany({ orderBy: { id: 'asc' } });
        return rows.map(serializeBus);
    }
    async findOne(id) {
        const bus = await this.prisma.buses.findUnique({ where: { id: BigInt(id) } });
        if (!bus)
            throw new common_1.NotFoundException('Bus not found');
        return serializeBus(bus);
    }
    async create(dto) {
        const created = await this.prisma.buses.create({
            data: {
                plate_number: dto.plateNumber.trim(),
                capacity: dto.capacity ?? 30,
                status: dto.status || 'ACTIVE',
                bus_type: dto.busType || 'Standard',
            },
        });
        return serializeBus(created);
    }
    async update(id, dto) {
        const updated = await this.prisma.buses.update({
            where: { id: BigInt(id) },
            data: {
                ...(dto.plateNumber ? { plate_number: dto.plateNumber.trim() } : {}),
                ...(dto.capacity !== undefined ? { capacity: dto.capacity } : {}),
                ...(dto.status ? { status: dto.status } : {}),
                ...(dto.busType ? { bus_type: dto.busType } : {}),
            },
        });
        return serializeBus(updated);
    }
    async remove(id) {
        await this.prisma.buses.delete({ where: { id: BigInt(id) } });
    }
};
exports.BusesService = BusesService;
exports.BusesService = BusesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BusesService);
//# sourceMappingURL=buses.service.js.map