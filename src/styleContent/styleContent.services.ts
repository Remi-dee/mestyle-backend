import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Style } from './schemas/styleContent.schema';
import { CreateStyleDto } from './dtos/createStyle.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class StyleService {
  constructor(
    @InjectModel(Style.name) private styleModel: Model<Style>,
    private cloudinaryService: CloudinaryService,
  ) {}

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
              createdAt: 1,
              updatedAt: 1,
              imageMetadata: 1,
              owner: {
                _id: '$owner._id',
                name: '$owner.name',
                username: '$owner.username',
                profileImage: '$owner.profileImage',
                email: '$owner.email',
              },
            },
          },
        ])
        .exec();

      console.log('Aggregation result:', JSON.stringify(result, null, 2));
      return result;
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

      // Create new style with image URLs
      const newStyle = new this.styleModel({
        ...createStyleDto,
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
        .populate('owner', 'name username profileImage')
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

  async deleteStyle(id: string): Promise<void> {
    try {
      const style = await this.styleModel.findById(id).exec();
      if (!style) {
        throw new NotFoundException('Style not found');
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
      console.error('Error deleting style:', error);
      throw new InternalServerErrorException('Failed to delete style');
    }
  }
}
