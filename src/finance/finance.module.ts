/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';
import { MongooseModule } from '@nestjs/mongoose';
import { finance, financeSchema } from './schema/finance.schema';

@Module({
  imports:[MongooseModule.forFeature([{name:finance.name,schema:financeSchema}])],
  controllers: [FinanceController],
  providers: [FinanceService]
})
export class FinanceModule {}
