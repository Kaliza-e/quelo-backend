import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { AuthUser } from '../common/decorators/current-user.decorator';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    me(user: AuthUser): Promise<{
        id: number;
        email: string | null;
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        phoneNumber: string | null;
        avatarUrl: string | null;
        role: string;
    }>;
    updateAvatar(user: AuthUser, body: {
        avatarUrl: string | null;
    }): Promise<{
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
