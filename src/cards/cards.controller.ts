import { Controller, Post } from '@nestjs/common';
import { CardsService } from './cards.service.js';
import { CreateCardDto } from './dto/create-cards.dto/create-card.dto.js';

@Controller('cards')
export class CardsController {
    constructor(private readonly cardsService: CardsService) {

    }

    @Post()
    createCard(createCardDto: CreateCardDto) {
        return "creando una tarjeta"
    }
}
