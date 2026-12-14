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
exports.AuthService = void 0;
exports.serializeUser = serializeUser;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcryptjs");
const prisma_service_1 = require("../database/prisma.service");
function serializeUser(u) {
    return {
        id: Number(u.id),
        email: u.email,
        username: u.username,
        firstName: u.first_name,
        lastName: u.last_name,
        phoneNumber: u.phone_number,
        avatarUrl: u.avatar_url || null,
        role: u.role || 'USER',
    };
}
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const email = dto.email.trim().toLowerCase();
        const username = dto.username.trim();
        const existing = await this.prisma.users.findFirst({
            where: {
                OR: [{ email }, { username }],
            },
        });
        if (existing) {
            throw new common_1.ConflictException('An account with this email or username already exists.');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const created = await this.prisma.users.create({
            data: {
                first_name: dto.firstName.trim(),
                last_name: dto.lastName.trim(),
                username,
                email,
                phone_number: dto.phoneNumber?.trim() || null,
                password: hashedPassword,
                role: 'USER',
            },
        });
        return {
            message: 'User registered successfully',
            email: created.email,
            role: created.role,
            user: serializeUser(created),
        };
    }
    async login(dto) {
        const identifier = (dto.username || dto.email || '').trim();
        if (!identifier) {
            throw new common_1.BadRequestException('Email or username is required.');
        }
        const user = await this.prisma.users.findFirst({
            where: {
                OR: [
                    { email: { equals: identifier, mode: 'insensitive' } },
                    { username: { equals: identifier, mode: 'insensitive' } },
                ],
            },
        });
        if (!user || !user.password) {
            throw new common_1.UnauthorizedException('Invalid email/username or password.');
        }
        const normalizedHash = user.password.startsWith('$2y$')
            ? '$2a$' + user.password.slice(4)
            : user.password;
        const valid = await bcrypt.compare(dto.password, normalizedHash);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid email/username or password.');
        }
        const role = user.role || 'USER';
        const token = await this.jwtService.signAsync({
            sub: user.email,
            role,
        });
        return {
            token,
            role,
            user: serializeUser(user),
        };
    }
    async getMe(email) {
        const user = await this.prisma.users.findUnique({ where: { email } });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        return serializeUser(user);
    }
    async updateAvatar(email, avatarUrl) {
        const updated = await this.prisma.users.update({
            where: { email },
            data: { avatar_url: avatarUrl },
        });
        return serializeUser(updated);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map