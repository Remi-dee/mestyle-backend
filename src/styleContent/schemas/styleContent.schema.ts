import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Persona } from 'src/personas/schemas/persona.schema';
import { User } from 'src/user/schemas/user.schema';

@Schema({ timestamps: true })
export class Style extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({
    required: false,
    ref: 'Persona',
    type: Types.ObjectId,
  })
  persona: Persona;

  @Prop({ required: false })
  occasions: string[];

  @Prop({ required: false })
  season: string;

  @Prop({ required: false })
  categories: string[];

  @Prop({ required: false })
  tags: string[];

  // Colours featured in the look — used for vibe/colour matching.
  @Prop({ type: [String], default: [] })
  colors: string[];

  // Body shapes this look flatters (e.g. "hourglass", "rectangle") — body-pillar matching.
  @Prop({ type: [String], default: [] })
  flatteringBodyShapes: string[];

  // Skin tones this look complements — body-pillar matching.
  @Prop({ type: [String], default: [] })
  suitableSkinTones: string[];

  @Prop({ required: false })
  priceRange: string;

  // Numeric price for commerce (NGN by default). priceRange stays for the
  // older free-text display; `price` powers cart totals and checkout.
  @Prop({ required: false })
  price: number;

  @Prop({ default: 'NGN' })
  currency: string;

  // 'ready-to-wear' items are cart-buyable; 'made-to-order' route through the
  // "order / contact seller" flow. Defaults per the owner's sellerType at seed.
  @Prop({
    default: 'ready-to-wear',
    enum: ['ready-to-wear', 'made-to-order'],
  })
  fulfilment: string;

  // Optional size options shown on the product detail page.
  @Prop({ type: [String], default: [] })
  sizes: string[];

  @Prop({ default: true })
  inStock: boolean;

  @Prop({ required: true })
  coverImage: string;

  @Prop({ type: [String] })
  additionalImages: string[];

  @Prop({
    type: {
      coverImage: {
        publicId: String,
        width: Number,
        height: Number,
        format: String,
        bytes: Number,
      },
      additionalImages: [
        {
          publicId: String,
          width: Number,
          height: Number,
          format: String,
          bytes: Number,
        },
      ],
    },
  })
  imageMetadata: {
    coverImage: {
      publicId: string;
      width: number;
      height: number;
      format: string;
      bytes: number;
    };
    additionalImages: Array<{
      publicId: string;
      width: number;
      height: number;
      format: string;
      bytes: number;
    }>;
  };

  @Prop({ required: true, ref: 'User', type: Types.ObjectId })
  owner: User;

  @Prop({ required: false })
  altText: string;

  @Prop({ required: false })
  createdAt: string;
}

export const StyleSchema = SchemaFactory.createForClass(Style);
