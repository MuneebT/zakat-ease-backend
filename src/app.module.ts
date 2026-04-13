import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { FinanceModule } from './finance/finance.module';

@Module({
  // eslint-disable-next-line prettier/prettier
  imports: [AuthModule,ConfigModule.forRoot({isGlobal:true}),MongooseModule.forRoot(process.env.MONGO_URI!), FinanceModule,],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
