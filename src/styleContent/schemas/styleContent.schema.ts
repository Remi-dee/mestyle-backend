import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Style extends Document {
  @Prop({ required: true })
  imageUrl: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: false })
  posterIcon: string;

  @Prop({ required: false })
  posterName: string;

  @Prop({ required: false })
  ageGroup: [];

  @Prop({ required: false })
  colorPreference: [];

  @Prop({ required: false })
  displayName: string;

  @Prop({ required: false })
  gender: [];

  @Prop({ required: false })
  heightGroup: [];

  @Prop({ required: false })
  skinTone: [];

  @Prop({ required: false })
  uploadTitle: string;

  @Prop({ required: false })
  occassion: string;

  @Prop({ required: false })
  altText: string;

  @Prop({ required: false })
  bodyShape: [];

  @Prop({ required: true })
  ownerImage: string;

  @Prop({ required: true })
  ownerName: string;
}

export const StyleSchema = SchemaFactory.createForClass(Style);
