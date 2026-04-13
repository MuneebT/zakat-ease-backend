import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema()
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  name: string;

  @Prop()
  password?: string; // optional for Google login

  @Prop({ unique: true })
  uid?: string; // optional, used for Google login

  @Prop()
  picture?: string; // optional, Google profile pic

  @Prop({ default: 'local' })
  provider?: string; // 'local' or 'google'
}

// eslint-disable-next-line prettier/prettier
export const UserSchema = SchemaFactory.createForClass(User);