import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { CardsService } from '../cards/cards.service.js';
import { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let findOneBy: ReturnType<typeof vi.fn>;
  let save: ReturnType<typeof vi.fn>;
  let merge: ReturnType<typeof vi.fn>;
  let getOne: ReturnType<typeof vi.fn>;
  let findAllByUser: ReturnType<typeof vi.fn>;

  const oldPassword = 'old-password';
  const oldPasswordHash = bcrypt.hashSync(oldPassword, 4);
  const activeUser = {
    id: 1,
    firstName: 'Alex',
    lastName: 'Perez',
    email: 'alex@example.com',
    passwordHash: oldPasswordHash,
    isActive: true,
  } as User;

  beforeEach(async () => {
    findOneBy = vi.fn();
    save = vi.fn();
    merge = vi.fn();
    getOne = vi.fn();
    findAllByUser = vi.fn().mockResolvedValue([]);

    const queryBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOneBy,
            create: vi.fn(),
            save,
            merge,
            createQueryBuilder: vi.fn().mockReturnValue(queryBuilder),
          },
        },
        {
          provide: CardsService,
          useValue: { findAllByUser },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOneById', () => {
    it('returns the user without passwordHash and with its cards', async () => {
      const cards = [{ id: 1, bankName: 'Banco Demo' }];
      findOneBy.mockResolvedValue(activeUser);
      findAllByUser.mockResolvedValue(cards);

      const result = await service.findOneById(1);

      expect(findAllByUser).toHaveBeenCalledWith(1);
      expect(result).not.toHaveProperty('passwordHash');
      expect(result).toEqual(
        expect.objectContaining({
          id: 1,
          email: activeUser.email,
          cards,
        }),
      );
    });

    it('throws NotFoundException when user does not exist', async () => {
      findOneBy.mockResolvedValue(null);

      await expect(service.findOneById(1)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(findAllByUser).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when user is inactive', async () => {
      findOneBy.mockResolvedValue(
        Object.assign({}, activeUser, { isActive: false }),
      );

      await expect(service.findOneById(1)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(findAllByUser).not.toHaveBeenCalled();
    });
  });

  describe('changePassword', () => {
    it('updates the password hash when current password is correct', async () => {
      getOne.mockResolvedValue(Object.assign({}, activeUser));
      save.mockImplementation((user: User) => Promise.resolve(user));

      const result = await service.changePassword(1, {
        currentPassword: oldPassword,
        newPassword: 'new-password',
      });

      expect(save).toHaveBeenCalledTimes(1);
      const savedUser = save.mock.calls[0][0] as User;
      await expect(
        bcrypt.compare('new-password', savedUser.passwordHash),
      ).resolves.toBe(true);
      expect(result).toEqual({
        message: 'Contraseña actualizada correctamente',
      });
    });

    it('throws BadRequestException when current password is wrong', async () => {
      getOne.mockResolvedValue(Object.assign({}, activeUser));

      await expect(
        service.changePassword(1, {
          currentPassword: 'wrong-password',
          newPassword: 'new-password',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(save).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when new password equals current', async () => {
      getOne.mockResolvedValue(Object.assign({}, activeUser));

      await expect(
        service.changePassword(1, {
          currentPassword: oldPassword,
          newPassword: oldPassword,
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(save).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when user does not exist or is inactive', async () => {
      getOne.mockResolvedValue(null);

      await expect(
        service.changePassword(1, {
          currentPassword: oldPassword,
          newPassword: 'new-password',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
