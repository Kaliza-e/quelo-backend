import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { ApplyInstitutionDto, CreateBranchDto, CreateQueueServiceDto } from './dto/institution.dto';
export declare function serializeInstitution(i: any): {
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
export declare function serializeBranch(b: any): {
    id: number;
    institutionId: number;
    name: any;
    address: any;
    openingHours: any;
    active: any;
};
export declare class InstitutionsService {
    private readonly prisma;
    private readonly audit;
    constructor(prisma: PrismaService, audit: AuditService);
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
    getBranches(institutionId: number): Promise<{
        id: number;
        institutionId: number;
        name: any;
        address: any;
        openingHours: any;
        active: any;
    }[]>;
    createBranch(institutionId: number, dto: CreateBranchDto): Promise<{
        id: number;
        institutionId: number;
        name: any;
        address: any;
        openingHours: any;
        active: any;
    }>;
    deleteBranch(branchId: number): Promise<void>;
    getServices(institutionId: number): Promise<any[]>;
    createService(institutionId: number, dto: CreateQueueServiceDto): Promise<{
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
    getStats(institutionId: number): Promise<{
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
