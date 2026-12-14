import { BusesService } from './buses.service';
import { CreateBusDto } from './dto/bus.dto';
export declare class BusesController {
    private readonly service;
    constructor(service: BusesService);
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
