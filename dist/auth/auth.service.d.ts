import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
export declare function serializeUser(u: {
    id: bigint;
    email: string | null;
    username: string | null;
    first_name: string | null;
    last_name: string | null;
    phone_number: string | null;
    avatar_url?: string | null;
    role: string | null;
}): {
    id: number;
    email: string | null;
    username: string | null;
    firstName: string | null;
    lastName: string | null;
    phoneNumber: string | null;
    avatarUrl: string | null;
    role: string;
};
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        message: string;
        email: string | null;
        role: string | null;
        user: {
            id: number;
            email: string | null;
            username: string | null;
            firstName: string | null;
            lastName: string | null;
            phoneNumber: string | null;
            avatarUrl: string | null;
            role: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        role: string;
        user: {
            id: number;
            email: string | null;
            username: string | null;
            firstName: string | null;
            lastName: string | null;
            phoneNumber: string | null;
            avatarUrl: string | null;
            role: string;
        };
    }>;
    getMe(email: string): Promise<{
        id: number;
        email: string | null;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        phoneNumber: string | null;
        avatarUrl: string | null;
        role: string;
    }>;
    updateAvatar(email: string, avatarUrl: string | null): Promise<{
        id: number;
        email: string | null;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        phoneNumber: string | null;
        avatarUrl: string | null;
        role: string;
    }>;
}
