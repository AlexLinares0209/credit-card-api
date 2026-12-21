import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCardDto } from './dto/create-card.dto.js';
import { UpdateCardDto } from './dto/update-card.dto.js';
import { Card } from './entities/card.entity.js';

@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(Card)
    private readonly cardRepository: Repository<Card>,
  ) {}

  async create(userId: number, createCardDto: CreateCardDto) {
    const card = this.cardRepository.create({
      bankName: createCardDto.bankName,
      lastFourDigits: createCardDto.lastFourDigits,
      creditLimit: createCardDto.creditLimit,
      closingDay: createCardDto.closingDay,
      paymentDueDay: createCardDto.paymentDueDay,
      userId,
    });

    return this.cardRepository.save(card);
  }

  findAllByUser(userId: number) {
    return this.cardRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneByUser(id: number, userId: number) {
    const card = await this.cardRepository.findOneBy({ id, userId });

    if (!card) {
      throw new NotFoundException('Tarjeta no encontrada');
    }

    return card;
  }

  async update(id: number, userId: number, updateCardDto: UpdateCardDto) {
    const card = await this.findOneByUser(id, userId);

    this.cardRepository.merge(card, updateCardDto);

    return this.cardRepository.save(card);
  }

  async remove(id: number, userId: number) {
    const card = await this.findOneByUser(id, userId);

    await this.cardRepository.remove(card);

    return {
      message: 'Tarjeta eliminada correctamente',
    };
  }
}
