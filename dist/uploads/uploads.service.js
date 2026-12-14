"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadsService = exports.MAX_IMAGE_SIZE_BYTES = exports.ALLOWED_IMAGE_MIME_TYPES = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
exports.ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
]);
exports.MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MIME_TO_EXT = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};
let UploadsService = class UploadsService {
    config;
    uploadRoot;
    constructor(config) {
        this.config = config;
        const dir = this.config.get('UPLOAD_DIR') || 'uploads';
        this.uploadRoot = path.resolve(process.cwd(), dir);
        if (!fs.existsSync(this.uploadRoot)) {
            fs.mkdirSync(this.uploadRoot, { recursive: true });
        }
    }
    getUploadRoot() {
        return this.uploadRoot;
    }
    async saveImage(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('No image file provided.');
        }
        if (!exports.ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            throw new common_1.BadRequestException('Unsupported image format. Please upload JPG, PNG, WebP, or GIF.');
        }
        if (file.size > exports.MAX_IMAGE_SIZE_BYTES) {
            throw new common_1.BadRequestException('Image file exceeds the 5 MB size limit.');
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
    async saveImages(files) {
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('Please select at least one image to upload.');
        }
        if (files.length > 5) {
            throw new common_1.BadRequestException('You can upload up to 5 images at once.');
        }
        return Promise.all(files.map((f) => this.saveImage(f)));
    }
    async deleteImage(filename) {
        const safeName = path.basename(filename);
        if (safeName !== filename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
            throw new common_1.BadRequestException('Invalid filename.');
        }
        const targetPath = path.join(this.uploadRoot, safeName);
        if (!fs.existsSync(targetPath)) {
            throw new common_1.NotFoundException('Image not found.');
        }
        await fs.promises.unlink(targetPath);
        return { deleted: true, filename: safeName };
    }
};
exports.UploadsService = UploadsService;
exports.UploadsService = UploadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadsService);
//# sourceMappingURL=uploads.service.js.map