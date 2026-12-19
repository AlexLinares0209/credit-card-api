import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class CreateUserDto {
   
   @IsString()
   @IsNotEmpty({ message: "El nombre no debe ir vacio" })
   @MaxLength(60)
   firstName: string
   
   @IsString()
   @IsNotEmpty({ message: "El apellido no debe ir vacio" })
   @MaxLength(60)
   lastName: string
   
   @IsEmail()
   @IsNotEmpty({ message: "El correo no debe ir vacio" })
   email: string
   
   @IsString()
   @IsNotEmpty()
   @MinLength(8)
   @MaxLength(72)
   password: string
}