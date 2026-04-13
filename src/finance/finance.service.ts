/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { finance } from './schema/finance.schema';
import { Model } from 'mongoose';
import { TransactionDTO } from 'src/dto/transactionDTO';

@Injectable()
export class FinanceService {
    constructor (@InjectModel (finance.name) private  financemodel:Model<finance>){}

    async addTransaction(transaction:TransactionDTO, userId:string):Promise<finance>{
        const {type,amount,date,description}=transaction;

        const savedransaction=await this.financemodel.create({
            ...transaction,
            userId: userId
        });

        return savedransaction;

    }

    async getTransactions(userId:string):Promise<finance[]>{
        return await this.financemodel.find({userId: userId}).sort({createdAt: -1}).exec();
    }

    async updateTransaction(transactionId:string, transaction:TransactionDTO, userId:string):Promise<finance | null>{
        return await this.financemodel.findOneAndUpdate(
            { _id: transactionId, userId: userId },
            transaction,
            { new: true }
        ).exec();
    }

    async deleteTransaction(transactionId:string, userId:string):Promise<boolean>{
        const result = await this.financemodel.deleteOne({
            _id: transactionId,
            userId: userId
        }).exec();
        return result.deletedCount > 0;
    }

}
