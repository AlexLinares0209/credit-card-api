import { Test, TestingModule } from '@nestjs/testing';
import type { Response } from 'express';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  let login: ReturnType<typeof vi.fn>;
  let res: { cookie: ReturnType<typeof vi.fn>; clearCookie: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    login = vi.fn();
    res = { cookie: vi.fn(), clearCookie: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: { login } }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('sets the access_token cookie and returns the user on login', async () => {
    const user = { id: 1, email: 'alex@example.com' };
    login.mockResolvedValue({ accessToken: 'jwt-token', user });

    const result = await controller.login(
      { email: user.email, password: 'password123' },
      res as unknown as Response,
    );

    expect(login).toHaveBeenCalledWith({
      email: user.email,
      password: 'password123',
    });
    expect(res.cookie).toHaveBeenCalledWith(
      'access_token',
      'jwt-token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
      }),
    );
    expect(result).toBe(user);
  });

  it('clears the access_token cookie on logout', () => {
    const result = controller.logout(res as unknown as Response);

    expect(res.clearCookie).toHaveBeenCalledWith(
      'access_token',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
    );
    expect(result).toEqual({ message: 'Sesion cerrada' });
  });
});
