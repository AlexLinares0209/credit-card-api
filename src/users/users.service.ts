import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import bcrypt from "bcrypt"

@Injectable()
export class UsersService {

   constructor(
      @InjectRepository(User)
      private readonly userRepository: Repository<User>
   ) { }

   async create(createUserDto: CreateUserDto) {
      // nombre, apellido y contraseña pueden ser iguales, pero se tiene que hacer validación por correo ya que no puede haber 2 correos iguales
      const userByEmail = await this.userRepository.findOneBy({
         email: createUserDto.email
      })

      if (userByEmail) {
         throw new BadRequestException("El correo ya está registrado")
      }

      const passwordHash = await bcrypt.hash(createUserDto.password, 10)

      const newUser = this.userRepository.create({
         firstName: createUserDto.firstName,
         lastName: createUserDto.lastName,
         email: createUserDto.email,
         passwordHash
      })

      const saved = await this.userRepository.save(newUser)
      const { passwordHash: _hash, ...safeUser } = saved

      return safeUser
   }

   // findAll() {
   //   return `This action returns all users`;
   // }

   // findOne(id: number) {
   //   return `This action returns a #${id} user`;
   // }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
