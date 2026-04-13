/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schema/user.schema';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports:[
    MongooseModule.forFeature([{name:User.name,schema:UserSchema}]),
    JwtModule.registerAsync({
      imports: [ConfigModule],            // import ConfigModule
      inject: [ConfigService],            // inject ConfigService
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('SECRET_KEY'), // read from env
        signOptions: { expiresIn: '1h' },
      }),
    }),
  
  ],

  
  controllers: [AuthController],
  // eslint-disable-next-line prettier/prettier
  providers: [AuthService]
})
export class AuthModule {}
