import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const prismaMock = {
    users: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };
  const jwtMock = {
    signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
  } as unknown as JwtService;

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(prismaMock as any, jwtMock);
  });

  it('registers a new user and always enforces USER role (prevents privilege escalation)', async () => {
    prismaMock.users.findFirst.mockResolvedValue(null);
    prismaMock.users.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: BigInt(10), ...data }),
    );

    const res = await service.register({
      firstName: 'Alex',
      lastName: 'Morgan',
      username: 'alexm',
      email: 'alex@quelo.app',
      phoneNumber: '+250788000111',
      password: 'Password123!',
      role: 'PLATFORM_ADMIN', // attempted escalation must be ignored
    });

    expect(res.role).toBe('USER');
    expect(prismaMock.users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ role: 'USER', email: 'alex@quelo.app' }),
      }),
    );
  });

  it('rejects duplicate email or username registration', async () => {
    prismaMock.users.findFirst.mockResolvedValue({ id: BigInt(1), email: 'alex@quelo.app' });
    await expect(
      service.register({
        firstName: 'Alex',
        lastName: 'Morgan',
        username: 'alexm',
        email: 'alex@quelo.app',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('authenticates existing users with Spring Security BCrypt ($2a$) hashes', async () => {
    const springStyleHash = await bcrypt.hash('SecretPass99', 10);
    prismaMock.users.findFirst.mockResolvedValue({
      id: BigInt(5),
      email: 'existing@quelo.app',
      username: 'existing',
      first_name: 'Sam',
      last_name: 'Lee',
      phone_number: null,
      password: springStyleHash,
      role: 'INSTITUTION_ADMIN',
    });

    const result = await service.login({ email: 'existing@quelo.app', password: 'SecretPass99' });
    expect(result.token).toBe('signed-jwt-token');
    expect(result.role).toBe('INSTITUTION_ADMIN');
    expect(result.user.id).toBe(5);
  });

  it('rejects invalid password with UnauthorizedException', async () => {
    const hash = await bcrypt.hash('CorrectPassword', 10);
    prismaMock.users.findFirst.mockResolvedValue({
      id: BigInt(5),
      email: 'existing@quelo.app',
      password: hash,
      role: 'USER',
    });

    await expect(
      service.login({ email: 'existing@quelo.app', password: 'WrongPassword' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
