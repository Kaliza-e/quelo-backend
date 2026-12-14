import { PrismaService } from '../database/prisma.service';
export declare class AuditService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    log(params: {
        actorEmail: string;
        actorRole: string;
        action: string;
        targetType: string;
        targetId: string;
        details: string;
    }): Promise<{
        id: bigint;
        action: string | null;
        actor_email: string | null;
        actor_role: string | null;
        details: string | null;
        target_id: string | null;
        target_type: string | null;
        timestamp: Date | null;
    }>;
    getRecent(limit?: number): Promise<{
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
