import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateBusDto } from './dto/bus.dto';

function serializeBus(b: any) {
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

@Injectable()
export class BusesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const rows = await this.prisma.buses.findMany({ orderBy: { id: 'asc' } });
    return rows.map(serializeBus);
  }

  async findOne(id: number) {
    const bus = await this.prisma.buses.findUnique({ where: { id: BigInt(id) } });
    if (!bus) throw new NotFoundException('Bus not found');
    return serializeBus(bus);
  }

  async create(dto: CreateBusDto) {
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

  async update(id: number, dto: Partial<CreateBusDto>) {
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

  async remove(id: number) {
    await this.prisma.buses.delete({ where: { id: BigInt(id) } });
  }
}
