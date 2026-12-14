import { ConfigService } from '@nestjs/config';
export interface UploadedImageMeta {
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
}
export declare const ALLOWED_IMAGE_MIME_TYPES: Set<string>;
export declare const MAX_IMAGE_SIZE_BYTES: number;
export declare class UploadsService {
    private readonly config;
    private readonly uploadRoot;
    constructor(config: ConfigService);
    getUploadRoot(): string;
    saveImage(file: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<UploadedImageMeta>;
    saveImages(files: Array<{
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }>): Promise<UploadedImageMeta[]>;
    deleteImage(filename: string): Promise<{
        deleted: boolean;
        filename: string;
    }>;
}
