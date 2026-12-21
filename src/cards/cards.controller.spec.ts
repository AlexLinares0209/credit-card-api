import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { JwtStrategy } from '../auth/strategies/jwt.strategy.js';
import { User } from '../users/entities/user.entity.js';
import { CardsController } from './cards.controller.js';
import { CardsService } from './cards.service.js';

describe('CardsController', () => {
  let app: INestApplication;
  let findOneBy: ReturnType<typeof vi.fn>;
  const cardsService = {
    create: vi.fn(),
    findAllByUser: vi.fn(),
    findOneByUser: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  const validCardBody = {
    bankName: 'Banco Demo',
    lastFourDigits: '1234',
    creditLimit: 1500.5,
    closingDay: 15,
    paymentDueDay: 5,
  };

  beforeAll(async () => {
    findOneBy = vi.fn();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        PassportModule,
        JwtModule.register({ secret: 'test-secret' }),
      ],
      controllers: [CardsController],
      providers: [
        { provide: CardsService, useValue: cardsService },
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
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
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
    cardsService.findAllByUser.mockResolvedValue([]);
    cardsService.create.mockImplementation(
      (userId: number, dto: Record<string, unknown>) => ({
        id: 10,
        userId,
        ...dto,
      }),
    );
  });

  const signToken = () =>
    app.get(JwtService).signAsync({ sub: 1, email: 'alex@example.com' });

  it('rejects requests without an access token cookie', async () => {
    await request(app.getHttpServer()).get('/cards').expect(401);
  });

  it('creates a card for the authenticated user', async () => {
    const token = await signToken();

    await request(app.getHttpServer())
      .post('/cards')
      .set('Cookie', `access_token=${token}`)
      .send(validCardBody)
      .expect(201);

    expect(cardsService.create).toHaveBeenCalledWith(
      1,
      expect.objectContaining(validCardBody),
    );
  });

  it('rejects invalid card data', async () => {
    const token = await signToken();

    await request(app.getHttpServer())
      .post('/cards')
      .set('Cookie', `access_token=${token}`)
      .send({ ...validCardBody, lastFourDigits: '12' })
      .expect(400);

    expect(cardsService.create).not.toHaveBeenCalled();
  });

  it('rejects a userId supplied in the body', async () => {
    const token = await signToken();

    await request(app.getHttpServer())
      .post('/cards')
      .set('Cookie', `access_token=${token}`)
      .send({ ...validCardBody, userId: 999 })
      .expect(400);

    expect(cardsService.create).not.toHaveBeenCalled();
  });

  it('lists only the authenticated user cards', async () => {
    const token = await signToken();
    cardsService.findAllByUser.mockResolvedValue([
      { id: 10, userId: 1, ...validCardBody },
    ]);

    await request(app.getHttpServer())
      .get('/cards')
      .set('Cookie', `access_token=${token}`)
      .expect(200);

    expect(cardsService.findAllByUser).toHaveBeenCalledWith(1);
  });
});
