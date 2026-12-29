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

// Real African-fashion photos from Pexels (free license, commercial use OK;
// images.pexels.com is whitelisted in the frontend next.config). Hotlinked by
// photo id so nothing is committed to the repo. Swap ids here to change imagery.
const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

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
        title: 'Soft Tailored Co-ord',
        description:
          'Relaxed two-piece in a soft neutral weave — an easy everyday staple.',
        cover: px(28988684),
        price: 28000,
        occasions: ['casual', 'work'],
        categories: ['sets'],
        colors: ['cream', 'ivory'],
        tags: ['minimal', 'everyday'],
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        title: 'Everyday Midi Dress',
        description: 'A clean midi you can throw on and go. Day to evening.',
        cover: px(28959523),
        price: 24000,
        occasions: ['casual', 'work'],
        categories: ['dresses'],
        colors: ['neutral'],
        tags: ['midi', 'versatile'],
        sizes: ['S', 'M', 'L'],
      },
      {
        title: 'Printed Day Dress',
        description: 'A bright printed dress for easy, colourful days.',
        cover: px(19069468),
        price: 22000,
        occasions: ['casual'],
        categories: ['dresses'],
        colors: ['multicolour'],
        tags: ['print', 'everyday'],
        sizes: ['S', 'M', 'L', 'XL'],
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
        title: 'Scarlet Statement Gown',
        description: 'A sculptural red gown made to turn heads at any event.',
        cover: px(35358561),
        price: 86000,
        occasions: ['wedding', 'gala'],
        categories: ['dresses'],
        colors: ['red'],
        tags: ['gown', 'occasion', 'formal'],
        sizes: ['S', 'M', 'L'],
      },
      {
        title: 'Ivory Occasion Look',
        description: 'A crisp ivory occasion outfit with a wide-brim finish.',
        cover: px(20187766),
        price: 64000,
        occasions: ['wedding', 'dinner'],
        categories: ['sets'],
        colors: ['ivory', 'white'],
        tags: ['occasion', 'elevated'],
        sizes: ['S', 'M', 'L'],
      },
      {
        title: 'Studio Print Dress',
        description:
          'A vibrant African-print dress, cut for a statement entrance.',
        cover: px(28649427),
        price: 52000,
        occasions: ['party', 'dinner'],
        categories: ['dresses'],
        colors: ['multicolour'],
        tags: ['print', 'statement'],
        sizes: ['S', 'M', 'L', 'XL'],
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
        title: 'Ankara Boubou',
        description:
          'A flowing Ankara boubou, cut to your measurements. Hand-finished.',
        cover: px(34249461),
        price: 65000,
        occasions: ['owambe', 'traditional'],
        categories: ['ankara', 'traditional'],
        colors: ['blue', 'multicolour'],
        tags: ['made-to-measure', 'ankara'],
      },
      {
        title: 'Ankara Occasion Set',
        description: 'A tailored Ankara set for owambe and family occasions.',
        cover: px(37994021),
        price: 72000,
        occasions: ['owambe', 'traditional'],
        categories: ['ankara', 'sets'],
        colors: ['multicolour'],
        tags: ['made-to-measure', 'ankara'],
      },
      {
        title: "Groom's Agbada",
        description: 'A regal three-piece agbada, tailored for the big day.',
        cover: px(38140938),
        price: 130000,
        occasions: ['wedding', 'traditional'],
        categories: ['agbada', 'traditional'],
        colors: ['teal', 'green'],
        tags: ['made-to-measure', 'agbada'],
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
    bio: "Men's bespoke — agbada, kaftans and senator styles cut to fit you exactly.",
    products: [
      {
        title: 'Three-Piece Agbada',
        description: 'Classic three-piece agbada, measured and tailored to you.',
        cover: px(8526759),
        price: 120000,
        occasions: ['wedding', 'traditional'],
        categories: ['agbada', 'traditional'],
        colors: ['blue'],
        tags: ['bespoke', 'agbada'],
      },
      {
        title: 'White Agbada & Fila',
        description:
          'A crisp white agbada with embroidered chest and matching fila.',
        cover: px(36445248),
        price: 110000,
        occasions: ['wedding', 'traditional'],
        categories: ['agbada', 'traditional'],
        colors: ['white', 'gold'],
        tags: ['bespoke', 'agbada', 'embroidery'],
      },
      {
        title: 'Maroon Senator Agbada',
        description: 'A sharp maroon agbada with a modern senator cut.',
        cover: px(37766536),
        price: 95000,
        occasions: ['traditional', 'event'],
        categories: ['agbada', 'senator'],
        colors: ['maroon', 'wine'],
        tags: ['bespoke', 'senator'],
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
    bio: 'One-off preloved and made-with-love pieces. When it is gone, it is gone.',
    products: [
      {
        title: 'Preloved Ankara Gown',
        description:
          'A gently-worn Ankara gown in rich prints. One piece only.',
        cover: px(39650491),
        price: 16000,
        occasions: ['owambe', 'casual'],
        categories: ['ankara', 'dresses'],
        colors: ['multicolour'],
        tags: ['preloved', 'one-of-one'],
      },
      {
        title: 'Vintage Print Maxi',
        description: 'A flowing printed maxi, lightly loved. A rare find.',
        cover: px(37994034),
        price: 12000,
        occasions: ['casual', 'beach'],
        categories: ['dresses'],
        colors: ['multicolour'],
        tags: ['preloved', 'one-of-one'],
      },
      {
        title: 'One-off Ankara Dress',
        description:
          'A standout Ankara dress styled in a Nigerian park. Single piece.',
        cover: px(38003154),
        price: 18000,
        occasions: ['owambe', 'party'],
        categories: ['ankara', 'dresses'],
        colors: ['multicolour'],
        tags: ['preloved', 'one-of-one'],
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
    bio: 'Curated occasion looks for men and women. DM to order.',
    products: [
      {
        title: 'Occasion Ankara Look',
        description: 'A put-together Ankara look for your next owambe.',
        cover: px(38003280),
        price: 20000,
        occasions: ['owambe', 'traditional'],
        categories: ['ankara', 'looks'],
        colors: ['multicolour'],
        tags: ['styled', 'occasion'],
      },
      {
        title: 'Abuja Park Dress',
        description: 'An elegant printed dress, styled and ready to wear.',
        cover: px(37993984),
        price: 17000,
        occasions: ['party', 'casual'],
        categories: ['dresses', 'looks'],
        colors: ['multicolour'],
        tags: ['styled'],
      },
      {
        title: "Men's Traditional Set",
        description: 'A sharp traditional set for the gentlemen. Styled to order.',
        cover: px(37335116),
        price: 26000,
        occasions: ['traditional', 'event'],
        categories: ['traditional', 'looks'],
        colors: ['neutral'],
        tags: ['styled', 'menswear'],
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
