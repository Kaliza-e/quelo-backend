import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export interface UploadedImageMeta {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

@Injectable()
export class UploadsService {
  private readonly uploadRoot: string;

  constructor(private readonly config: ConfigService) {
    const dir = this.config.get<string>('UPLOAD_DIR') || 'uploads';
    this.uploadRoot = path.resolve(process.cwd(), dir);
    if (!fs.existsSync(this.uploadRoot)) {
      fs.mkdirSync(this.uploadRoot, { recursive: true });
    }
  }

  getUploadRoot(): string {
    return this.uploadRoot;
  }

  async saveImage(file: {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
  }): Promise<UploadedImageMeta> {
    if (!file || !file.buffer) {
      throw new BadRequestException('No image file provided.');
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException(
        'Unsupported image format. Please upload JPG, PNG, WebP, or GIF.',
      );
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new BadRequestException('Image file exceeds the 5 MB size limit.');
    }

    const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
    const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    const targetPath = path.join(this.uploadRoot, filename);

    await fs.promises.writeFile(targetPath, file.buffer);

    return {
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${filename}`,
    };
  }

  async saveImages(
    files: Array<{
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    }>,
  ): Promise<UploadedImageMeta[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Please select at least one image to upload.');
    }
    if (files.length > 5) {
      throw new BadRequestException('You can upload up to 5 images at once.');
    }
    return Promise.all(files.map((f) => this.saveImage(f)));
  }

  async deleteImage(filename: string): Promise<{ deleted: boolean; filename: string }> {
    // Prevent path traversal
    const safeName = path.basename(filename);
    if (safeName !== filename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      throw new BadRequestException('Invalid filename.');
    }

    const targetPath = path.join(this.uploadRoot, safeName);
    if (!fs.existsSync(targetPath)) {
      throw new NotFoundException('Image not found.');
    }

    await fs.promises.unlink(targetPath);
    return { deleted: true, filename: safeName };
  }
}
