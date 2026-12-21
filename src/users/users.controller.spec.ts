import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import cookieParser from 'cookie-parser';
import type { Response } from 'express';
import request from 'supertest';
import { JwtStrategy } from '../auth/strategies/jwt.strategy.js';
import { User } from './entities/user.entity.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: {
    findOneById: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
    changePassword: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    usersService = {
      findOneById: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
      changePassword: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns the authenticated user profile', async () => {
    const safeUser = { id: 1, email: 'alex@example.com' };
    usersService.findOneById.mockResolvedValue(safeUser);

    const result = await controller.findMe({
      userId: 1,
      email: 'alex@example.com',
    });

    expect(usersService.findOneById).toHaveBeenCalledWith(1);
    expect(result).toBe(safeUser);
  });

  it('updates only the authenticated user', async () => {
    const dto = { firstName: 'Nuevo' };

    await controller.updateMe(
      { userId: 1, email: 'alex@example.com' },
      dto,
    );

    expect(usersService.update).toHaveBeenCalledWith(1, dto);
  });

  it('changes only the authenticated user password', async () => {
    const dto = {
      currentPassword: 'old-password',
      newPassword: 'new-password',
    };

    await controller.changePassword(
      { userId: 1, email: 'alex@example.com' },
      dto,
    );

    expect(usersService.changePassword).toHaveBeenCalledWith(1, dto);
  });

  it('deactivates the authenticated user and clears the access token cookie', async () => {
    const res = { clearCookie: vi.fn() };
    usersService.remove.mockResolvedValue({
      message: 'Usuario desactivado correctamente',
    });

    const result = await controller.removeMe(
      { userId: 1, email: 'alex@example.com' },
      res as unknown as Response,
    );

    expect(usersService.remove).toHaveBeenCalledWith(1);
    expect(res.clearCookie).toHaveBeenCalledWith(
      'access_token',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
    );
    expect(result).toEqual({ message: 'Usuario desactivado correctamente' });
  });
});

describe('UsersController authentication', () => {
  let app: INestApplication;
  let findOneBy: ReturnType<typeof vi.fn>;
  const usersService = {
    findOneById: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    changePassword: vi.fn(),
  };

  beforeAll(async () => {
    findOneBy = vi.fn();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        PassportModule,
        JwtModule.register({ secret: 'test-secret' }),
      ],
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: usersService },
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: { getOrThrow: vi.fn().mockReturnValue('test-secret') },
        },
        { provide: getRepositoryToken(User), useValue: { findOneBy } },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    findOneBy.mockResolvedValue({
      id: 1,
      email: 'alex@example.com',
      isActive: true,
    });
    usersService.findOneById.mockResolvedValue({
      id: 1,
      email: 'alex@example.com',
    });
  });

  const signToken = () =>
    app.get(JwtService).signAsync({ sub: 1, email: 'alex@example.com' });

  it('rejects GET /users/me without an access token cookie', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
  });

  it('returns GET /users/me for an authenticated active user', async () => {
    const token = await signToken();

    await request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', `access_token=${token}`)
      .expect(200)
      .expect({ id: 1, email: 'alex@example.com' });
  });

  it('rejects a token belonging to an inactive user', async () => {
    findOneBy.mockResolvedValue({
      id: 1,
      email: 'alex@example.com',
      isActive: false,
    });
    const token = await signToken();

    await request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', `access_token=${token}`)
      .expect(401);
  });

  it('clears the cookie when deleting the authenticated account', async () => {
    const token = await signToken();
    usersService.remove.mockResolvedValue({
      message: 'Usuario desactivado correctamente',
    });

    const response = await request(app.getHttpServer())
      .delete('/users/me')
      .set('Cookie', `access_token=${token}`)
      .expect(200);

    expect(response.headers['set-cookie']).toEqual(
      expect.arrayContaining([expect.stringContaining('access_token=')]),
    );
    expect(usersService.remove).toHaveBeenCalledWith(1);
  });
});
