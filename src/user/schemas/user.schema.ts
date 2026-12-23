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

  // Seller archetype — drives the commerce model: 'ready-to-wear' sells via
  // cart/checkout, 'tailor' and 'personal' sell via "order / contact seller",
  // 'customer' is buyer-only. Hybrid-by-seller-type demo decision.
  @Prop({
    default: 'customer',
    enum: ['customer', 'ready-to-wear', 'tailor', 'personal'],
  })
  sellerType: string;

  // Storefront display name (sellers). Falls back to username when empty.
  @Prop({ default: '' })
  businessName: string;

  // Nigeria-first: city/area shown on the storefront (e.g. "Lagos").
  @Prop({ default: '' })
  location: string;

  // Marks seeded demo accounts so they can be listed/cleared as a set.
  @Prop({ default: false })
  isDemo: boolean;

  @Prop({ type: [{ type: String }] })
  createdStyles: string[]; // Array of style IDs or image URLs
}

export const UserSchema = SchemaFactory.createForClass(User);
