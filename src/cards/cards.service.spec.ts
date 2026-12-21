import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Card } from './entities/card.entity.js';
import { CardsService } from './cards.service.js';

describe('CardsService', () => {
  let service: CardsService;
  let find: ReturnType<typeof vi.fn>;
  let findOneBy: ReturnType<typeof vi.fn>;
  let create: ReturnType<typeof vi.fn>;
  let save: ReturnType<typeof vi.fn>;
  let merge: ReturnType<typeof vi.fn>;
  let remove: ReturnType<typeof vi.fn>;

  const cardDto = {
    bankName: 'Banco Demo',
    lastFourDigits: '1234',
    creditLimit: 1500.5,
    closingDay: 15,
    paymentDueDay: 5,
  };
  const card = { id: 10, userId: 7, ...cardDto } as Card;

  beforeEach(async () => {
    find = vi.fn();
    findOneBy = vi.fn();
    create = vi.fn();
    save = vi.fn();
    merge = vi.fn();
    remove = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CardsService,
        {
          provide: getRepositoryToken(Card),
          useValue: { find, findOneBy, create, save, merge, remove },
        },
      ],
    }).compile();

    service = module.get<CardsService>(CardsService);
  });

  it('creates a card assigned to the given user', async () => {
    create.mockImplementation((data: Partial<Card>) => data);
    save.mockImplementation((data: Partial<Card>) =>
      Promise.resolve({ id: 10, ...data }),
    );

    const result = await service.create(7, cardDto);

    expect(create).toHaveBeenCalledWith({ ...cardDto, userId: 7 });
    expect(result).toEqual(expect.objectContaining({ id: 10, userId: 7 }));
  });

  it('lists only cards belonging to the given user', async () => {
    find.mockResolvedValue([card]);

    const result = await service.findAllByUser(7);

    expect(find).toHaveBeenCalledWith({
      where: { userId: 7 },
      order: { createdAt: 'DESC' },
    });
    expect(result).toEqual([card]);
  });

  it('returns a card owned by the user', async () => {
    findOneBy.mockResolvedValue(card);

    const result = await service.findOneByUser(10, 7);

    expect(findOneBy).toHaveBeenCalledWith({ id: 10, userId: 7 });
    expect(result).toBe(card);
  });

  it('throws NotFoundException when the card does not belong to the user', async () => {
    findOneBy.mockResolvedValue(null);

    await expect(service.findOneByUser(10, 8)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates a card owned by the user', async () => {
    const cardToUpdate = Object.assign({}, card);
    findOneBy.mockResolvedValue(cardToUpdate);
    merge.mockImplementation((target: Card, data: Partial<Card>) =>
      Object.assign(target, data),
    );
    save.mockImplementation((data: Card) => Promise.resolve(data));

    const result = await service.update(10, 7, { bankName: 'Nuevo Banco' });

    expect(merge).toHaveBeenCalledWith(cardToUpdate, {
      bankName: 'Nuevo Banco',
    });
    expect(result.bankName).toBe('Nuevo Banco');
  });

  it('does not update a card belonging to another user', async () => {
    findOneBy.mockResolvedValue(null);

    await expect(
      service.update(10, 8, { bankName: 'Nuevo Banco' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(merge).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it('removes a card owned by the user', async () => {
    findOneBy.mockResolvedValue(card);
    remove.mockResolvedValue(card);

    const result = await service.remove(10, 7);

    expect(remove).toHaveBeenCalledWith(card);
    expect(result).toEqual({ message: 'Tarjeta eliminada correctamente' });
  });

  it('does not remove a card belonging to another user', async () => {
    findOneBy.mockResolvedValue(null);

    await expect(service.remove(10, 8)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(remove).not.toHaveBeenCalled();
  });
});
