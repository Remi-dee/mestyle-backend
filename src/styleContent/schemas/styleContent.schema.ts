import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Style extends Document {
  @Prop({ required: true })
  styleImage: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  posterIcon: string;

  @Prop({ required: true })
  posterName: string;
}

export const StyleSchema = SchemaFactory.createForClass(Style);
