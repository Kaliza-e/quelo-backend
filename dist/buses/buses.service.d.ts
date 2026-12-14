import { PrismaService } from '../database/prisma.service';
import { CreateBusDto } from './dto/bus.dto';
export declare class BusesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: number;
        plateNumber: any;
        capacity: any;
        status: any;
        busType: any;
        driverId: number | null;
        busCompanyId: number | null;
    }[]>;
    findOne(id: number): Promise<{
        id: number;
        plateNumber: any;
        capacity: any;
        status: any;
        busType: any;
        driverId: number | null;
        busCompanyId: number | null;
    }>;
    create(dto: CreateBusDto): Promise<{
        id: number;
        plateNumber: any;
        capacity: any;
        status: any;
        busType: any;
        driverId: number | null;
        busCompanyId: number | null;
    }>;
    update(id: number, dto: Partial<CreateBusDto>): Promise<{
        id: number;
        plateNumber: any;
        capacity: any;
        status: any;
        busType: any;
        driverId: number | null;
        busCompanyId: number | null;
    }>;
    remove(id: number): Promise<void>;
}
