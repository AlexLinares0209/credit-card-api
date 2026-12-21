import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'El correo debe ser valido' })
  @IsNotEmpty({ message: 'El correo no debe ir vacio' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña no debe ir vacia' })
  password: string;
}
