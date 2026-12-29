import {
  ForbiddenException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Style } from './schemas/styleContent.schema';
import { Persona, PersonaDocument } from '../personas/schemas/persona.schema';
import { User } from '../user/schemas/user.schema';
import { CreateStyleDto } from './dtos/createStyle.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { computeMatch, toStringArray } from './matching/style-matching';

// Array-ish fields that arrive JSON-stringified over multipart and must be
// unwrapped into real string[] for reliable matching and display.
const ARRAY_FIELDS = [
  'occasions',
  'categories',
  'tags',
  'colors',
  'flatteringBodyShapes',
  'suitableSkinTones',
] as const;

/** Return a shallow copy of a style with its array fields normalised. */
function normaliseStyleArrays<T extends Record<string, any>>(style: T): T {
  const out: Record<string, any> = { ...style };
  for (const field of ARRAY_FIELDS) out[field] = toStringArray(style[field]);
  return out as T;
}

export interface StyleFeedResult {
  /** true when ranked against a persona, false for the no-persona fallback. */
  personalized: boolean;
  persona: { id: string; name: string } | null;
  page: number;
  limit: number;
  total: number;
  items: Array<Record<string, any> & { matchScore: number; matchReasons: string[] }>;
}

@Injectable()
export class StyleService {
  constructor(
    @InjectModel(Style.name) private styleModel: Model<Style>,
    @InjectModel(Persona.name) private personaModel: Model<PersonaDocument>,
    @InjectModel(User.name) private userModel: Model<User>,
    private cloudinaryService: CloudinaryService,
  ) {}

  /**
   * Public storefront: a seller's public profile plus the looks they've posted,
   * newest first. Powers the /seller/[username] page.
   */
  async getSellerStorefront(username: string) {
    const seller = await this.userModel
      .findOne({ username })
      .select('username businessName location sellerType avatarSeed bio')
      .lean();
    if (!seller) {
      throw new NotFoundException('Seller not found');
    }
    const rawItems = await this.styleModel
      .find({ owner: (seller as any)._id })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    const items = rawItems.map((s: any) => normaliseStyleArrays(s));
    return { seller, items };
  }

  /**
   * Persona-driven feed. Ranks every look against the user's active persona
   * (falling back to their most recent persona), returning each look with a
   * match score and the human-readable reasons behind it. When the user has no
   * persona yet, returns recent looks unranked so the feed is never empty.
   */
  async getFeed(
    userId: string,
    limit = 20,
    page = 1,
  ): Promise<StyleFeedResult> {
    try {
      const safeLimit = Math.min(Math.max(limit, 1), 50);
      const safePage = Math.max(page, 1);

      // Active persona first, else the most recently created one.
      const persona =
        (await this.personaModel.findOne({ userId, isActive: true }).lean()) ||
        (await this.personaModel
          .findOne({ userId })
          .sort({ createdAt: -1 })
          .lean());

      const rawStyles = await this.styleModel
        .find()
        .populate('owner', 'name username profileImage email avatarSeed sellerType businessName location')
        .lean()
        .exec();
      const styles = rawStyles.map((s: any) => normaliseStyleArrays(s));

      // No persona → recent looks, unranked, so the feed still has content.
      if (!persona) {
        const sorted = styles.sort(
          (a: any, b: any) =>
            new Date(b.createdAt as any).getTime() -
            new Date(a.createdAt as any).getTime(),
        );
        const start = (safePage - 1) * safeLimit;
        return {
          personalized: false,
          persona: null,
          page: safePage,
          limit: safeLimit,
          total: sorted.length,
          items: sorted
            .slice(start, start + safeLimit)
            .map((s: any) => ({ ...s, matchScore: null, matchReasons: [] })),
        };
      }

      const scored = styles
        .map((style: any) => {
          const { score, reasons } = computeMatch(persona as any, style);
          return { ...style, matchScore: score, matchReasons: reasons };
        })
        .sort((a, b) => {
          if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
          // Tie-break on recency.
          return (
            new Date(b.createdAt as any).getTime() -
            new Date(a.createdAt as any).getTime()
          );
        });

      const start = (safePage - 1) * safeLimit;
      return {
        personalized: true,
        persona: {
          id: (persona as any)._id.toString(),
          name: (persona as any).personaName,
        },
        page: safePage,
        limit: safeLimit,
        total: scored.length,
        items: scored.slice(start, start + safeLimit),
      };
    } catch (error) {
      console.error('Error building style feed:', error);
      throw new InternalServerErrorException('Failed to build style feed');
    }
  }

  /** All looks created by a given user, newest first, arrays normalised. */
  async getMyStyles(userId: string): Promise<any[]> {
    try {
      const styles = await this.styleModel
        .find({ owner: userId })
        .populate('owner', 'name username profileImage avatarSeed sellerType businessName location')
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return styles.map((s: any) => normaliseStyleArrays(s));
    } catch (error) {
      console.error('Error fetching user styles:', error);
      throw new InternalServerErrorException('Failed to fetch your styles');
    }
  }

  async getRandomStyles(limit: number): Promise<Style[]> {
    try {
      const result = await this.styleModel
        .aggregate([
          { $sample: { size: limit } },
          {
            $lookup: {
              from: 'users',
              let: { ownerId: { $toObjectId: '$owner' } },
              pipeline: [
                {
                  $match: {
                    $expr: { $eq: ['$_id', '$$ownerId'] },
                  },
                },
              ],
              as: 'owner',
            },
          },
          {
            $unwind: {
              path: '$owner',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              _id: 1,
              title: 1,
              description: 1,
              altText: 1,
              coverImage: 1,
              additionalImages: 1,
              occasions: 1,
              season: 1,
              categories: 1,
              tags: 1,
              priceRange: 1,
              price: 1,
              currency: 1,
              fulfilment: 1,
              sizes: 1,
              inStock: 1,
              createdAt: 1,
              updatedAt: 1,
              imageMetadata: 1,
              owner: {
                _id: '$owner._id',
                name: '$owner.name',
                username: '$owner.username',
                profileImage: '$owner.profileImage',
                email: '$owner.email',
                avatarSeed: '$owner.avatarSeed',
                sellerType: '$owner.sellerType',
                businessName: '$owner.businessName',
                location: '$owner.location',
              },
            },
          },
        ])
        .exec();

      // Normalise array fields (older rows stored them JSON-stringified).
      return result.map((s: any) => normaliseStyleArrays(s));
    } catch (error) {
      console.error('Error fetching random styles:', error);
      throw new InternalServerErrorException('Failed to fetch random styles');
    }
  }

  async createStyle(
    createStyleDto: CreateStyleDto,
    userId: string,
    files: Express.Multer.File[],
  ): Promise<Style> {
    try {
      // Upload images to Cloudinary
      const { coverImage, additionalImages } =
        await this.cloudinaryService.uploadMultipleImages(files);

      // Create new style with image URLs. Normalise array fields first: the
      // creator form sends them JSON-stringified over multipart.
      const newStyle = new this.styleModel({
        ...createStyleDto,
        ...normaliseStyleArrays(createStyleDto as any),
        owner: userId,
        coverImage: coverImage.url,
        additionalImages: additionalImages.map((img) => img.url),
        imageMetadata: {
          coverImage: {
            publicId: coverImage.public_id,
            width: coverImage.width,
            height: coverImage.height,
            format: coverImage.format,
            bytes: coverImage.bytes,
          },
          additionalImages: additionalImages.map((img) => ({
            publicId: img.public_id,
            width: img.width,
            height: img.height,
            format: img.format,
            bytes: img.bytes,
          })),
        },
      });

      return await newStyle.save();
    } catch (error) {
      console.error('Error creating style:', error);
      // If there's an error, try to clean up uploaded images
      if (error.coverImage?.public_id) {
        await this.cloudinaryService.deleteImage(error.coverImage.public_id);
      }
      if (error.additionalImages) {
        await this.cloudinaryService.deleteMultipleImages(
          error.additionalImages.map((img) => img.public_id),
        );
      }
      throw new InternalServerErrorException('Failed to create style');
    }
  }

  async getStyleById(id: string): Promise<Style> {
    try {
      const style = await this.styleModel
        .findById(id)
        .populate('owner', 'name username profileImage avatarSeed sellerType businessName location')
        .exec();
      if (!style) {
        throw new NotFoundException('Style not found');
      }
      return style;
    } catch (error) {
      console.error('Error fetching style by id:', error);
      throw new InternalServerErrorException('Failed to fetch style');
    }
  }

  async deleteStyle(id: string, userId: string): Promise<void> {
    try {
      const style = await this.styleModel.findById(id).exec();
      if (!style) {
        throw new NotFoundException('Style not found');
      }

      // Only the owner may delete their own look.
      if (String(style.owner) !== String(userId)) {
        throw new ForbiddenException('You can only delete your own looks');
      }

      // Delete images from Cloudinary
      if (style.imageMetadata) {
        if (style.imageMetadata.coverImage) {
          await this.cloudinaryService.deleteImage(
            style.imageMetadata.coverImage.publicId,
          );
        }
        if (style.imageMetadata.additionalImages) {
          await this.cloudinaryService.deleteMultipleImages(
            style.imageMetadata.additionalImages.map((img) => img.publicId),
          );
        }
      }

      // Delete style from database
      await this.styleModel.findByIdAndDelete(id).exec();
    } catch (error) {
      // Preserve intended 404/403 responses; only wrap unexpected failures.
      if (error instanceof HttpException) throw error;
      console.error('Error deleting style:', error);
      throw new InternalServerErrorException('Failed to delete style');
    }
  }
}
