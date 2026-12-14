import { InstitutionsService } from './institutions.service';
import { ApplyInstitutionDto, CreateBranchDto, CreateQueueServiceDto } from './dto/institution.dto';
import { AuthUser } from '../common/decorators/current-user.decorator';
export declare class InstitutionsController {
    private readonly service;
    constructor(service: InstitutionsService);
    getApproved(): Promise<any[]>;
    getDetail(id: number): Promise<{
        institution: {
            id: number;
            name: any;
            category: any;
            description: any;
            address: any;
            city: any;
            country: any;
            contactEmail: any;
            contactPhone: any;
            status: any;
            ownerUserId: number | null;
            createdAt: any;
            approvedAt: any;
        };
        branches: {
            id: number;
            institutionId: number;
            name: any;
            address: any;
            openingHours: any;
            active: any;
        }[];
        services: any[];
    }>;
    apply(dto: ApplyInstitutionDto, user: AuthUser | null): Promise<{
        id: number;
        name: any;
        category: any;
        description: any;
        address: any;
        city: any;
        country: any;
        contactEmail: any;
        contactPhone: any;
        status: any;
        ownerUserId: number | null;
        createdAt: any;
        approvedAt: any;
    }>;
    getBranches(id: number): Promise<{
        id: number;
        institutionId: number;
        name: any;
        address: any;
        openingHours: any;
        active: any;
    }[]>;
    createBranch(id: number, dto: CreateBranchDto): Promise<{
        id: number;
        institutionId: number;
        name: any;
        address: any;
        openingHours: any;
        active: any;
    }>;
    deleteBranch(branchId: number): Promise<void>;
    getServices(id: number): Promise<any[]>;
    createService(id: number, dto: CreateQueueServiceDto): Promise<{
        id: number;
        institutionId: number;
        branchId: number | null;
        name: string;
        codePrefix: string;
        description: string | null;
        avgServiceMinutes: number;
        active: boolean;
        waitingCount: number;
        estimatedWaitMinutes: number;
    }>;
    deleteService(serviceId: number): Promise<void>;
    getStats(id: number): Promise<{
        totalTickets: number;
        waiting: number;
        serving: number;
        completed: number;
        skipped: number;
        completionRate: number;
        branchesCount: number;
        servicesCount: number;
    }>;
}
