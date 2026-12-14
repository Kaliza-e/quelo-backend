export declare class ReportItemDto {
    type: string;
    title: string;
    category?: string;
    description?: string;
    location?: string;
    dateOccurred?: string;
    imageUrl?: string;
    imageUrls?: string[];
    institutionId?: number;
}
export declare class SubmitClaimDto {
    claimantName?: string;
    claimantEmail?: string;
    claimantPhone?: string;
    proofDetails: string;
    identifyingMarks?: string;
}
export declare class ReviewClaimDto {
    status: string;
    reviewNotes?: string;
}
