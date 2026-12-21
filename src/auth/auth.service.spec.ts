import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let getOne: ReturnType<typeof vi.fn>;
  let addSelect: ReturnType<typeof vi.fn>;
  let where: ReturnType<typeof vi.fn>;
  let signAsync: ReturnType<typeof vi.fn>;

  const password = 'password123';
  const passwordHash = bcrypt.hashSync(password, 4);
  const user = {
    id: 1,
    firstName: 'Alex',
    lastName: 'Perez',
    email: 'alex@example.com',
    passwordHash,
    isActive: true,
  } as User;

  beforeEach(async () => {
    getOne = vi.fn().mockResolvedValue(user);
    addSelect = vi.fn().mockReturnThis();
    where = vi.fn().mockReturnThis();
    signAsync = vi.fn().mockResolvedValue('jwt-token');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            createQueryBuilder: vi
              .fn()
              .mockReturnValue({ addSelect, where, getOne }),
          },
        },
        { provide: JwtService, useValue: { signAsync } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('returns an access token and the user without passwordHash', async () => {
    const result = await service.login({
      email: user.email,
      password,
    });

    expect(addSelect).toHaveBeenCalledWith('user.passwordHash');
    expect(signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });
    expect(result).toEqual({
      accessToken: 'jwt-token',
      user: expect.objectContaining({
        id: user.id,
        email: user.email,
      }),
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('throws UnauthorizedException when password is wrong', async () => {
    await expect(
      service.login({ email: user.email, password: 'wrong-password' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException when user does not exist', async () => {
    getOne.mockResolvedValue(null);

    await expect(
      service.login({ email: 'missing@example.com', password }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException when user is inactive', async () => {
    getOne.mockResolvedValue(Object.assign({}, user, { isActive: false }));

    await expect(
      service.login({ email: user.email, password }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(signAsync).not.toHaveBeenCalled();
  });
});
