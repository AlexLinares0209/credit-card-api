import { Transform } from 'class-transformer';
import {
   IsInt,
   IsNotEmpty,
   IsNumber,
   IsPositive,
   IsString,
   Matches,
   Max,
   MaxLength,
   Min,
} from 'class-validator';

export class CreateCardDto {
   @Transform(({ value }) =>
      typeof value === 'string' ? value.trim() : value,
   )
   @IsString()
   @IsNotEmpty({ message: 'El banco no debe ir vacio' })
   @MaxLength(60)
   bankName: string;

   @Transform(({ value }) =>
      typeof value === 'string' ? value.trim() : value,
   )
   @IsString()
   @IsNotEmpty({ message: 'Los ultimos 4 digitos no deben ir vacios' })
   @Matches(/^\d{4}$/, {
      message: 'Debe contener exactamente los ultimos 4 digitos',
   })
   lastFourDigits: string;

   @IsNumber(
      { maxDecimalPlaces: 2 },
      { message: 'El limite de credito debe tener hasta 2 decimales' },
   )
   @IsPositive({ message: 'El limite de credito debe ser un numero positivo' })
   creditLimit: number;

   @IsInt()
   @Min(1)
   @Max(31)
   closingDay: number;

   @IsInt()
   @Min(1)
   @Max(31)
   paymentDueDay: number;
}
