import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CloudinaryService {
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private readonly ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/avif',
    'image/webp',
  ];

  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadImage(
    file: Express.Multer.File,
    isCover: boolean = false,
  ): Promise<{
    url: string;
    public_id: string;
    format: string;
    width: number;
    height: number;
    bytes: number;
  }> {
    try {
      // Validate file size
      if (file.size > this.MAX_FILE_SIZE) {
        throw new Error(
          `File size too large. Maximum size is ${this.MAX_FILE_SIZE / (1024 * 1024)}MB`,
        );
      }

      // Validate file type
      if (!this.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        throw new Error(
          `Invalid file type. Allowed types: ${this.ALLOWED_MIME_TYPES.join(', ')}`,
        );
      }

      // Define transformations based on whether it's a cover image or not
      const transformations = isCover
        ? [
            {
              width: 1200,
              height: 1600,
              crop: 'fill',
              gravity: 'auto',
              quality: 'auto',
              fetch_format: 'auto',
            },
          ]
        : [
            {
              width: 800,
              height: 800,
              crop: 'fill',
              gravity: 'auto',
              quality: 'auto',
              fetch_format: 'auto',
            },
          ];

      const result: UploadApiResponse = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              folder: 'styles',
              resource_type: 'auto',
              transformation: transformations,
              eager: [
                {
                  width: 300,
                  height: 300,
                  crop: 'fill',
                  gravity: 'auto',
                  quality: 'auto',
                  fetch_format: 'auto',
                },
              ],
              eager_async: true,
              eager_notification_url: this.configService.get(
                'CLOUDINARY_NOTIFICATION_URL',
              ),
            },
            (error, res) => {
              if (error) reject(error);
              else resolve(res);
            },
          )
          .end(file.buffer);
      });

      return {
        url: result.secure_url,
        public_id: result.public_id,
        format: result.format,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
      };
    } catch (error: any) {
      throw new Error(`Image upload failed: ${error.message}`);
    }
  }

  async uploadMultipleImages(files: Express.Multer.File[]): Promise<{
    coverImage: any;
    additionalImages: any[];
  }> {
    try {
      if (!files || files.length === 0) {
        throw new Error('No files provided');
      }

      // Upload cover image (first image)
      const coverImage = await this.uploadImage(files[0], true);

      // Upload additional images
      const additionalImages = await Promise.all(
        files.slice(1).map((file) => this.uploadImage(file, false)),
      );

      return {
        coverImage,
        additionalImages,
      };
    } catch (error: any) {
      throw new Error(`Multiple image upload failed: ${error.message}`);
    }
  }

  async deleteImage(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error: any) {
      throw new Error(`Image deletion failed: ${error.message}`);
    }
  }

  async deleteMultipleImages(publicIds: string[]): Promise<void> {
    try {
      await Promise.all(publicIds.map((id) => this.deleteImage(id)));
    } catch (error: any) {
      throw new Error(`Multiple image deletion failed: ${error.message}`);
    }
  }
}
