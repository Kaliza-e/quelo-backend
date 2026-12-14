export declare class ApplyInstitutionDto {
    name: string;
    category?: string;
    description?: string;
    address?: string;
    city?: string;
    country?: string;
    contactEmail?: string;
    contactPhone?: string;
}
export declare class CreateBranchDto {
    name: string;
    address?: string;
    openingHours?: string;
}
export declare class CreateQueueServiceDto {
    name: string;
    codePrefix?: string;
    description?: string;
    avgServiceMinutes?: number;
    branchId?: number;
}
