import { UploadsService } from './uploads.service';
export declare class UploadsController {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    uploadImages(files: Array<{
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }>): Promise<{
        count: number;
        files: import("./uploads.service").UploadedImageMeta[];
    }>;
    deleteImage(filename: string): Promise<{
        deleted: boolean;
        filename: string;
    }>;
}
