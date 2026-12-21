import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'La contraseña actual no debe ir vacia' })
  currentPassword: string;

  @IsString()
  @IsNotEmpty({ message: 'La nueva contraseña no debe ir vacia' })
  @MinLength(8)
  @MaxLength(72)
  newPassword: string;
}
