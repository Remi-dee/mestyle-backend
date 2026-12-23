/**
 * Seeds demo seller accounts + products so the app looks like real usage for
 * showing people. Idempotent: every run first clears existing demo data
 * (everything tagged isDemo), then reinserts. Pass --clean to only remove.
 *
 *   yarn seed          # clear + reseed
 *   yarn seed --clean  # remove all demo data, insert nothing
 *
 * NOTE: runs against whatever MONGODB_URI points to (production Atlas).
 * All demo accounts share DEMO_PASSWORD so they can be logged in during a demo.
 */
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { AppModule } from '../app.module';

const DEMO_PASSWORD = 'mestyle-demo';

// Repo-relative image paths — served by the frontend from /public/images.
// Swap these for real African-fashion photos (stock or AI) later; the seed is
// the only place to change. Reused across products for this first pass.
const IMG = {
  womanYellow: '/images/medium-shot-woman-with-yellow-suit-2.png',
  womanPark: '/images/medium-shot-woman-posing-park-1.png',
  manCharming: '/images/charming-man-posing-with-copy-space-1.png',
  womanPositive: '/images/confident-woman-being-body-positive.png',
  manCool: '/images/portrait-cool-man-with-sunglasses-dancing.png',
  rack: '/images/clothing-rack-with-floral-hawaiian-shirts-hangers-hat-1.png',
  manClassy: '/images/conversation-nationality-work-male-business-classy.png',
  heroC: '/images/hero/heroImage_center.jpg',
  heroL: '/images/hero/heroImage_left.jpg',
  heroR: '/images/hero/heroImage_right.jpg',
  creatorC: '/images/creator/creatorStack_center.png',
  creatorL: '/images/creator/creatorStack_left.png',
  creatorR: '/images/creator/creatorStack_right.png',
};

type SeedProduct = {
  title: string;
  description: string;
  cover: string;
  price: number;
  occasions: string[];
  categories: string[];
  colors: string[];
  tags: string[];
  sizes?: string[];
};

type SeedAccount = {
  username: string;
  email: string;
  businessName: string;
  location: string;
  sellerType: 'ready-to-wear' | 'tailor' | 'personal';
  avatarSeed: string;
  bio: string;
  products: SeedProduct[];
};

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;

const ACCOUNTS: SeedAccount[] = [
  {
    username: 'lagosthread',
    email: 'lagosthread@demo.mestyle.ng',
    businessName: 'Lagos Thread Co.',
    location: 'Lagos',
    sellerType: 'ready-to-wear',
    avatarSeed: 'lagos-thread-co',
    bio: 'Minimal everyday ready-to-wear. Clean lines, made for the Lagos heat.',
    products: [
      {
        title: 'Cream Linen Two-Piece',
        description:
          'Breezy cream linen set — relaxed shirt and wide trousers. An easy everyday staple.',
        cover: IMG.womanYellow,
        price: 28000,
        occasions: ['casual', 'work'],
        categories: ['sets'],
        colors: ['cream', 'beige'],
        tags: ['linen', 'minimal', 'everyday'],
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        title: 'Terracotta Wrap Dress',
        description:
          'Soft terracotta wrap dress that flatters every shape. Day to evening.',
        cover: IMG.womanPark,
        price: 34000,
        occasions: ['casual', 'dinner'],
        categories: ['dresses'],
        colors: ['terracotta', 'rust'],
        tags: ['wrap', 'versatile'],
        sizes: ['S', 'M', 'L'],
      },
      {
        title: 'Everyday Utility Shirt',
        description: 'Boxy cotton utility shirt with chest pockets. Throw-on ease.',
        cover: IMG.manCharming,
        price: 18000,
        occasions: ['casual'],
        categories: ['tops'],
        colors: ['olive'],
        tags: ['cotton', 'utility'],
        sizes: ['M', 'L', 'XL'],
      },
    ],
  },
  {
    username: 'studioember',
    email: 'studioember@demo.mestyle.ng',
    businessName: 'Studio Ember',
    location: 'Lagos',
    sellerType: 'ready-to-wear',
    avatarSeed: 'studio-ember',
    bio: 'Elevated occasionwear for weddings, dinners and the moments in between.',
    products: [
      {
        title: 'Amber Satin Gown',
        description:
          'Floor-length amber satin gown with a draped back. Made to turn heads.',
        cover: IMG.womanPositive,
        price: 86000,
        occasions: ['wedding', 'gala'],
        categories: ['dresses'],
        colors: ['amber', 'gold'],
        tags: ['satin', 'occasion', 'formal'],
        sizes: ['S', 'M', 'L'],
      },
      {
        title: 'Structured Blazer Dress',
        description: 'Sharp double-breasted blazer dress. Power dressing, done.',
        cover: IMG.womanYellow,
        price: 52000,
        occasions: ['work', 'dinner'],
        categories: ['dresses', 'tailoring'],
        colors: ['black'],
        tags: ['blazer', 'structured'],
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        title: 'Evening Silk Set',
        description: 'Fluid silk cami and trouser set in deep emerald.',
        cover: IMG.womanPark,
        price: 68000,
        occasions: ['dinner', 'party'],
        categories: ['sets'],
        colors: ['emerald', 'green'],
        tags: ['silk', 'evening'],
        sizes: ['S', 'M', 'L'],
      },
    ],
  },
  {
    username: 'aso_by_tolu',
    email: 'asobytolu@demo.mestyle.ng',
    businessName: 'Aṣọ by Tolu',
    location: 'Ibadan',
    sellerType: 'tailor',
    avatarSeed: 'aso-by-tolu',
    bio: 'Made-to-measure Ankara & agbada. Bring your fabric or choose ours.',
    products: [
      {
        title: 'Bespoke Agbada Set',
        description:
          'Three-piece agbada tailored to your measurements. Hand-finished embroidery at the neck.',
        cover: IMG.manClassy,
        price: 120000,
        occasions: ['wedding', 'traditional'],
        categories: ['agbada', 'traditional'],
        colors: ['white', 'gold'],
        tags: ['made-to-measure', 'embroidery', 'ankara'],
      },
      {
        title: 'Ankara Peplum & Skirt',
        description:
          'Structured peplum top with a fitted midi skirt, cut from your chosen Ankara.',
        cover: IMG.womanPositive,
        price: 65000,
        occasions: ['owambe', 'traditional'],
        categories: ['ankara', 'sets'],
        colors: ['multicolour'],
        tags: ['made-to-measure', 'peplum'],
      },
      {
        title: 'Classic Kaftan',
        description: 'Flowing embroidered kaftan, tailored to length. Timeless.',
        cover: IMG.manCharming,
        price: 48000,
        occasions: ['traditional', 'casual'],
        categories: ['kaftan', 'traditional'],
        colors: ['navy'],
        tags: ['made-to-measure', 'embroidery'],
      },
    ],
  },
  {
    username: 'kdtailoring',
    email: 'kdtailoring@demo.mestyle.ng',
    businessName: 'KD Tailoring',
    location: 'Abuja',
    sellerType: 'tailor',
    avatarSeed: 'kd-tailoring',
    bio: "Men's bespoke — suits, kaftans and shirts cut to fit you exactly.",
    products: [
      {
        title: 'Two-Piece Wool Suit',
        description:
          'Half-canvas two-piece suit in charcoal wool. Full measurement fitting included.',
        cover: IMG.manClassy,
        price: 150000,
        occasions: ['work', 'wedding'],
        categories: ['suits', 'tailoring'],
        colors: ['charcoal', 'grey'],
        tags: ['bespoke', 'wool', 'half-canvas'],
      },
      {
        title: 'Senator Kaftan',
        description: 'Clean senator-style kaftan and trouser, tailored to measure.',
        cover: IMG.manCool,
        price: 72000,
        occasions: ['traditional', 'work'],
        categories: ['kaftan', 'senator'],
        colors: ['wine'],
        tags: ['bespoke', 'senator'],
      },
      {
        title: 'Oxford Dress Shirt',
        description: 'Made-to-measure Oxford shirt. Your collar, your cuffs.',
        cover: IMG.manCharming,
        price: 32000,
        occasions: ['work'],
        categories: ['shirts', 'tailoring'],
        colors: ['white', 'blue'],
        tags: ['bespoke', 'cotton'],
      },
    ],
  },
  {
    username: 'nnekascloset',
    email: 'nnekascloset@demo.mestyle.ng',
    businessName: "Nneka's Closet",
    location: 'Enugu',
    sellerType: 'personal',
    avatarSeed: 'nnekas-closet',
    bio: 'One-off thrift finds and preloved designer. When it is gone, it is gone.',
    products: [
      {
        title: 'Vintage Denim Jacket',
        description:
          'Preloved oversized denim jacket, lightly distressed. One piece only.',
        cover: IMG.manCool,
        price: 14000,
        occasions: ['casual'],
        categories: ['outerwear', 'thrift'],
        colors: ['blue', 'denim'],
        tags: ['preloved', 'vintage', 'one-of-one'],
      },
      {
        title: 'Printed Maxi Dress',
        description: 'Flowy printed maxi, gently used. A rare find in a size 12.',
        cover: IMG.womanPark,
        price: 9000,
        occasions: ['casual', 'beach'],
        categories: ['dresses', 'thrift'],
        colors: ['multicolour'],
        tags: ['preloved', 'one-of-one'],
      },
      {
        title: 'Designer Tote (Preloved)',
        description: 'Authenticated preloved leather tote. Minor wear, lots of life left.',
        cover: IMG.rack,
        price: 23000,
        occasions: ['everyday'],
        categories: ['bags', 'accessories'],
        colors: ['tan', 'brown'],
        tags: ['preloved', 'leather', 'designer'],
      },
    ],
  },
  {
    username: 'amarastyles',
    email: 'amarastyles@demo.mestyle.ng',
    businessName: 'Amara Styles',
    location: 'Port Harcourt',
    sellerType: 'personal',
    avatarSeed: 'amara-styles',
    bio: 'Accessories and styling bundles to finish the look. DM to order.',
    products: [
      {
        title: 'Beaded Statement Necklace',
        description: 'Hand-strung beaded necklace in warm earth tones.',
        cover: IMG.creatorC,
        price: 7500,
        occasions: ['traditional', 'party'],
        categories: ['accessories', 'jewellery'],
        colors: ['amber', 'brown'],
        tags: ['handmade', 'beaded'],
      },
      {
        title: 'Gele & Headwrap Bundle',
        description: 'Two premium geles plus a styling guide. Owambe ready.',
        cover: IMG.creatorL,
        price: 12000,
        occasions: ['owambe', 'traditional'],
        categories: ['accessories', 'headwear'],
        colors: ['gold', 'multicolour'],
        tags: ['gele', 'bundle'],
      },
      {
        title: 'Everyday Styling Bundle',
        description: 'A curated set of three accessories to lift your basics.',
        cover: IMG.creatorR,
        price: 18000,
        occasions: ['everyday'],
        categories: ['accessories', 'bundles'],
        colors: ['neutral'],
        tags: ['bundle', 'styling'],
      },
    ],
  },
];

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  const userModel = app.get<Model<any>>(getModelToken('User'));
  const styleModel = app.get<Model<any>>(getModelToken('Style'));

  // Idempotent: clear all existing demo data first.
  const existing = await userModel.find({ isDemo: true }).select('_id');
  const existingIds = existing.map((u: any) => u._id);
  const removedStyles = await styleModel.deleteMany({
    owner: { $in: existingIds },
  });
  await userModel.deleteMany({ isDemo: true });
  console.log(
    `Cleared ${existingIds.length} demo accounts and ${removedStyles.deletedCount} styles.`,
  );

  if (process.argv.includes('--clean')) {
    await app.close();
    console.log('Clean complete. Nothing seeded.');
    return;
  }

  const hashed = await bcrypt.hash(DEMO_PASSWORD, 10);
  let userCount = 0;
  let styleCount = 0;

  for (const acc of ACCOUNTS) {
    const user = await userModel.create({
      username: acc.username,
      email: acc.email,
      password: hashed,
      avatarSeed: acc.avatarSeed,
      bio: acc.bio,
      sellerType: acc.sellerType,
      businessName: acc.businessName,
      location: acc.location,
      isDemo: true,
    });
    userCount += 1;

    const fulfilment =
      acc.sellerType === 'ready-to-wear' ? 'ready-to-wear' : 'made-to-order';

    for (const p of acc.products) {
      await styleModel.create({
        title: p.title,
        description: p.description,
        owner: user._id,
        coverImage: p.cover,
        additionalImages: [],
        occasions: p.occasions,
        categories: p.categories,
        colors: p.colors,
        tags: p.tags,
        sizes: p.sizes ?? [],
        price: p.price,
        currency: 'NGN',
        priceRange: naira(p.price),
        fulfilment,
        inStock: true,
        altText: `${p.title} by ${acc.businessName}`,
      });
      styleCount += 1;
    }
    console.log(`  ${acc.businessName}: ${acc.products.length} products`);
  }

  console.log(
    `\nSeeded ${userCount} demo accounts and ${styleCount} products.`,
  );
  console.log(`Demo login password (all accounts): ${DEMO_PASSWORD}`);
  await app.close();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
