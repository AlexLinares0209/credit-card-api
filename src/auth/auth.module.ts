import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';

@Module({
   imports: [
      ConfigModule,
      TypeOrmModule.forFeature([User]),
      JwtModule.registerAsync({
         inject: [ConfigService],
         useFactory: (configService: ConfigService) => ({
            secret: configService.getOrThrow<string>('JWT_SECRET'),
            signOptions: { expiresIn: '15m' },
         }),
      }),
   ],
   controllers: [AuthController],
   providers: [AuthService, JwtStrategy],
})
export class AuthModule { }
