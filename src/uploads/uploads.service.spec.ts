import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { UploadsService, MAX_IMAGE_SIZE_BYTES } from './uploads.service';

describe('UploadsService', () => {
  const tempDir = path.join(process.cwd(), 'tmp-test-uploads');
  let service: UploadsService;

  beforeEach(() => {
    const configMock = {
      get: jest.fn().mockReturnValue('tmp-test-uploads'),
    } as unknown as ConfigService;
    service = new UploadsService(configMock);
  });

  afterAll(async () => {
    if (fs.existsSync(tempDir)) {
      await fs.promises.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('rejects unsupported mime types', async () => {
    await expect(
      service.saveImage({
        originalname: 'doc.pdf',
        mimetype: 'application/pdf',
        size: 1024,
        buffer: Buffer.from('pdf'),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects files exceeding 5 MB', async () => {
    await expect(
      service.saveImage({
        originalname: 'huge.png',
        mimetype: 'image/png',
        size: MAX_IMAGE_SIZE_BYTES + 1,
        buffer: Buffer.from('png'),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('saves valid image and prevents path traversal on delete', async () => {
    const saved = await service.saveImage({
      originalname: 'earbuds.jpg',
      mimetype: 'image/jpeg',
      size: 12,
      buffer: Buffer.from('fakejpegdata'),
    });

    expect(saved.url).toMatch(/^\/uploads\/.+\.jpg$/);
    expect(fs.existsSync(path.join(tempDir, saved.filename))).toBe(true);

    await expect(service.deleteImage('../secret.txt')).rejects.toBeInstanceOf(BadRequestException);
    const del = await service.deleteImage(saved.filename);
    expect(del.deleted).toBe(true);
    await expect(service.deleteImage(saved.filename)).rejects.toBeInstanceOf(NotFoundException);
  });
});
