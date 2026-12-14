import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../database/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

export function serializeUser(u: {
  id: bigint;
  email: string | null;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
  avatar_url?: string | null;
  role: string | null;
}) {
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

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim();

    const existing = await this.prisma.users.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });
    if (existing) {
      throw new ConflictException('An account with this email or username already exists.');
    }

    // Security invariant: never allow privilege escalation via self-registration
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

  async login(dto: LoginDto) {
    const identifier = (dto.username || dto.email || '').trim();
    if (!identifier) {
      throw new BadRequestException('Email or username is required.');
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
      throw new UnauthorizedException('Invalid email/username or password.');
    }

    // bcryptjs verifies Spring Security's BCryptPasswordEncoder ($2a$/$2b$) hashes seamlessly
    const normalizedHash = user.password.startsWith('$2y$')
      ? '$2a$' + user.password.slice(4)
      : user.password;
    const valid = await bcrypt.compare(dto.password, normalizedHash);

    if (!valid) {
      throw new UnauthorizedException('Invalid email/username or password.');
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

  async getMe(email: string) {
    const user = await this.prisma.users.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return serializeUser(user);
  }

  async updateAvatar(email: string, avatarUrl: string | null) {
    const updated = await this.prisma.users.update({
      where: { email },
      data: { avatar_url: avatarUrl },
    });
    return serializeUser(updated);
  }
}
