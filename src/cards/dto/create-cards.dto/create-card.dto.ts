import { IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, Matches, Max, Min } from "class-validator";

export class CreateCardDto {
    @IsString()
    @IsNotEmpty()
    bankName: string;

    @Matches(/^\d{4}$/)
    cardNumber: string;

    @IsNumber()
    @IsPositive({ message: "El monto debe ser un numero positivo" })
    creditLimit: number;

    @IsInt()
    @Min(1)
    @Max(31)
    closingDay: Date

    @IsInt()
    @Min(1)
    @Max(31)
    paymentDueDay: Date
}