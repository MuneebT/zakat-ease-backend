/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Get, MisdirectedException, Param, Post, Put, UseGuards, Request } from '@nestjs/common';
import { FinanceService } from './finance.service';
import { AuthguardGuard } from 'src/authguard/authguard.guard';
import { TransactionDTO } from 'src/dto/transactionDTO';

@Controller('finance')
export class FinanceController {
    
    constructor(private readonly financeservice:FinanceService){}

    @Post('zakat')
    @UseGuards(AuthguardGuard)
    async addTransaction(@Body() transaction:TransactionDTO, @Request() req: any){
        const userId = req.user.id;
        const savedtransaction=await this.financeservice.addTransaction(transaction, userId);

        if(savedtransaction){
            return {message:"Transaction Added Succesfully"}
        }
        throw new MisdirectedException("Transaction Failed")
    }

    @Get('transactions')
    @UseGuards(AuthguardGuard)
    async getTransactions(@Request() req: any){
        const userId = req.user.id;
        const transactions = await this.financeservice.getTransactions(userId);
        return { transactions };
    }

    @Put('transactions/:id')
    @UseGuards(AuthguardGuard)
    async updateTransaction(
        @Param('id') transactionId: string,
        @Body() transaction: TransactionDTO,
        @Request() req: any
    ){
        const userId = req.user.id;
        const updatedTransaction = await this.financeservice.updateTransaction(transactionId, transaction, userId);
        
        if(updatedTransaction){
            return {message:"Transaction Updated Successfully", transaction: updatedTransaction}
        }
        throw new MisdirectedException("Transaction Update Failed or Not Found")
    }

    @Delete('transactions/:id')
    @UseGuards(AuthguardGuard)
    async deleteTransaction(@Param('id') transactionId: string, @Request() req: any){
        const userId = req.user.id;
        const deleted = await this.financeservice.deleteTransaction(transactionId, userId);
        
        if(deleted){
            return {message:"Transaction Deleted Successfully"}
        }
        throw new MisdirectedException("Transaction Delete Failed or Not Found")
    }
}
