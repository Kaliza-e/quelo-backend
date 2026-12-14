import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
export declare class PlatformService {
    private readonly prisma;
    private readonly audit;
    constructor(prisma: PrismaService, audit: AuditService);
    getOverview(): Promise<{
        totalInstitutions: number;
        approvedInstitutions: number;
        pendingApplications: number;
        totalUsers: number;
        totalQueueTickets: number;
        activeQueueTickets: number;
        totalLostFoundItems: number;
        recoveredItems: number;
        pendingClaims: number;
    }>;
    getAllInstitutions(): Promise<{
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
    }[]>;
    updateInstitutionStatus(id: number, status: string, actor: AuthUser | null): Promise<{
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
    getAllUsers(): Promise<{
        id: number;
        email: string | null;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        phoneNumber: string | null;
        avatarUrl: string | null;
        role: string;
    }[]>;
    updateUserRole(id: number, role: string, actor: AuthUser | null): Promise<{
        id: number;
        email: string | null;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        phoneNumber: string | null;
        avatarUrl: string | null;
        role: string;
    }>;
    getAuditLogs(): Promise<{
        id: number;
        actorEmail: string | null;
        actorRole: string | null;
        action: string | null;
        targetType: string | null;
        targetId: string | null;
        details: string | null;
        timestamp: Date | null;
    }[]>;
}
