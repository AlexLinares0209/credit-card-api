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
      const userWithSameEmail = await this.userRepository.findOneBy({
         email: createUserDto.email
      })

      if (userWithSameEmail) {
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

   async update(id: number, updateUserDto: UpdateUserDto) {
      const userToUpdate = await this.userRepository.findOneBy({ id })

      if (!userToUpdate) {
         throw new NotFoundException("Usuario no encontrado");
      }

      if (updateUserDto.email && updateUserDto.email !== userToUpdate.email) {
         // comprobar si el nuevo correo pertenece a otro usuario
         const userWithSameEmail = await this.userRepository.findOneBy({
            email: updateUserDto.email
         })

         if (userWithSameEmail) {
            throw new BadRequestException("El correo ya esta registrado")
         }
      }

      const { password, ...userData } = updateUserDto

      if (password) {
         // procesamos la nueva contraseña
         const newPasswordHash = await bcrypt.hash(password, 10)

         userToUpdate.passwordHash = newPasswordHash
      }

      Object.assign(userToUpdate, userData)
      
      const updatedUser = await this.userRepository.save(userToUpdate);
      const { passwordHash: _hash, ...safeUser } = updatedUser;

      return safeUser;

   }

   async remove(id: number) {
      const userToDelete = await this.userRepository.findOneBy({ id })

      if (!userToDelete) {
         throw new NotFoundException("Usuario no encontrado")
      }

      userToDelete.isActive = false

      await this.userRepository.save(userToDelete)

      return {
         message: "Usuario desactivado correctamente"
      }

   }
}
