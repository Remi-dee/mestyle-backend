import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../user/schemas/user.schema';

export type PersonaDocument = Persona & Document;

@Schema({ timestamps: true })
export class Persona extends Document {
  @Prop({ required: true })
  personaName: string;

  @Prop({ required: true })
  gender: string;

  @Prop({ required: true })
  ageGroup: string;

  @Prop({ type: [String], default: [] })
  occasion: string[];

  @Prop({ type: [String], default: [] })
  colorPreference: string[];

  @Prop({ default: '' })
  bodyShape: string;

  @Prop({ default: '' })
  skinTone: string;

  @Prop({ default: '' })
  heightGroup: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: User;

  @Prop({ default: false })
  isActive: boolean;
}

export const PersonaSchema = SchemaFactory.createForClass(Persona);
