import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../../users/entities/user.entity.js';
import { JwtStrategy } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let findOneBy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    findOneBy = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: { getOrThrow: vi.fn().mockReturnValue('test-secret') },
        },
        { provide: getRepositoryToken(User), useValue: { findOneBy } },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('returns the authenticated user when the token is valid and user is active', async () => {
    findOneBy.mockResolvedValue({
      id: 1,
      email: 'alex@example.com',
      isActive: true,
    });

    await expect(
      strategy.validate({ sub: 1, email: 'alex@example.com' }),
    ).resolves.toEqual({ userId: 1, email: 'alex@example.com' });
  });

  it('rejects a token whose user no longer exists', async () => {
    findOneBy.mockResolvedValue(null);

    await expect(
      strategy.validate({ sub: 1, email: 'alex@example.com' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a token whose user is inactive', async () => {
    findOneBy.mockResolvedValue({
      id: 1,
      email: 'alex@example.com',
      isActive: false,
    });

    await expect(
      strategy.validate({ sub: 1, email: 'alex@example.com' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a payload without a numeric subject', async () => {
    await expect(
      strategy.validate({ email: 'alex@example.com' } as never),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(findOneBy).not.toHaveBeenCalled();
  });
});
