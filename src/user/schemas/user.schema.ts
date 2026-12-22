import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;
@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: false })
  password: string;

  @Prop({ default: '' })
  profileImage: string;

  // Stable seed for the user's generated (anonymous) avatar. Empty = fall back
  // to username/email so every user still gets a deterministic face.
  @Prop({ default: '' })
  avatarSeed: string;

  @Prop({ default: '' })
  bio: string;

  @Prop({ type: [{ type: String }] })
  createdStyles: string[]; // Array of style IDs or image URLs
}

export const UserSchema = SchemaFactory.createForClass(User);
