import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;
@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true })
  user_name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: false })
  password: string;

  @Prop({ default: '' })
  profileImage: string;

  @Prop({ default: '' })
  bio: string;

  @Prop({ type: [{ type: String }] })
  createdStyles: string[]; // Array of style IDs or image URLs
}

export const UserSchema = SchemaFactory.createForClass(User);
