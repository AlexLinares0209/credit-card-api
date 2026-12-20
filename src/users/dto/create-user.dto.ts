import { Transform } from "class-transformer"
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class CreateUserDto {
   
   @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
   @IsString()
   @IsNotEmpty({ message: "El nombre no debe ir vacio" })
   @MaxLength(60)
   firstName: string
   
   @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
   @IsString()
   @IsNotEmpty({ message: "El apellido no debe ir vacio" })
   @MaxLength(60)
   lastName: string
   
   @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
   @IsEmail({}, { message: "El correo debe ser valido" })
   @IsNotEmpty({ message: "El correo no debe ir vacio" })
   @MaxLength(255, { message: "El correo electrónico debe tener una longitud igual o inferior a 255 caracteres." })
   email: string
   
   @IsString()
   @IsNotEmpty()
   @MinLength(8)
   @MaxLength(72)
   password: string
}