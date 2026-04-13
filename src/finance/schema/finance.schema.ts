/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import { Prop } from "@nestjs/mongoose";

export type  FinanceDocument=finance & Document

@Schema()
export class finance{

    @Prop({required:true})
    type:string
    @Prop({required:true})
    amount:number
    @Prop({required:true})
    date:string
    @Prop({required:true})
    description:string
    @Prop({required:true})
    userId:string
}

export const financeSchema=SchemaFactory.createForClass(finance)