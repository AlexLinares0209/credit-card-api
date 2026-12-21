import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import { CardsService } from '../cards/cards.service.js';
import bcrypt from "bcrypt"

@Injectable()
export class UsersService {

   constructor(
      @InjectRepository(User)
      private readonly userRepository: Repository<User>,
      private readonly cardsService: CardsService,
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

   async findOneById(id: number) {
      const user = await this.userRepository.findOneBy({ id })

      if (!user || !user.isActive) {
         throw new NotFoundException("Usuario no encontrado");
      }

      const cards = await this.cardsService.findAllByUser(id)

      return {
         id: user.id,
         firstName: user.firstName,
         lastName: user.lastName,
         email: user.email,
         createdAt: user.createdAt,
         updatedAt: user.updatedAt,
         isActive: user.isActive,
         cards,
      }
   }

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

      // Antes la contraseña se actualizaba aquí; ahora va en changePassword
      // const { password, ...userData } = updateUserDto
      // if (password) {
      //    const newPasswordHash = await bcrypt.hash(password, 10)
      //    userToUpdate.passwordHash = newPasswordHash
      // }
      // Object.assign(userToUpdate, userData)

      this.userRepository.merge(userToUpdate, updateUserDto)

      const updatedUser = await this.userRepository.save(userToUpdate);
      const { passwordHash: _hash, ...safeUser } = updatedUser;

      return safeUser;

   }

   async changePassword(id: number, changePasswordDto: ChangePasswordDto) {
      const user = await this.userRepository
         .createQueryBuilder('user')
         .addSelect('user.passwordHash')
         .where('user.id = :id', { id })
         .getOne()

      if (!user || !user.isActive || !user.passwordHash) {
         throw new NotFoundException("Usuario no encontrado");
      }

      if (!(await bcrypt.compare(changePasswordDto.currentPassword, user.passwordHash))) {
         throw new BadRequestException("La contraseña actual es incorrecta");
      }

      if (await bcrypt.compare(changePasswordDto.newPassword, user.passwordHash)) {
         throw new BadRequestException("La nueva contraseña debe ser diferente a la actual");
      }

      user.passwordHash = await bcrypt.hash(changePasswordDto.newPassword, 10)
      await this.userRepository.save(user)

      return {
         message: "Contraseña actualizada correctamente"
      }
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
