import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Style } from './schemas/styleContent.schema';
import { CreateStyleDto } from './dtos/createStyle.dto';

@Injectable()
export class StyleService {
  constructor(@InjectModel(Style.name) private styleModel: Model<Style>) {}

  async getRandomStyles(limit: number): Promise<Style[]> {
    try {
      return await this.styleModel
        .aggregate([{ $sample: { size: limit } }])
        .exec();
    } catch (error) {
      console.log('Error fetching random styles:', error);
      console.error('Error fetching random styles:', error);
      throw new InternalServerErrorException('Failed to fetch random styles');
    }
  }
  // Create a new style
  async createStyle(createStyleDto: CreateStyleDto): Promise<Style> {
    try {
      const newStyle = new this.styleModel(createStyleDto);
      return await newStyle.save();
    } catch (error) {
      console.log('Error creating style:', error);
      console.error('Error creating style:', error);
      throw new InternalServerErrorException('Failed to create style');
    }
  }

  async getStyleById(id: string): Promise<Style> {
    try {
      const style = await this.styleModel.findById(id).exec();
      if (!style) {
        throw new NotFoundException('Style not found');
      }
      return style;
    } catch (error) {
      console.error('Error fetching style by id:', error);
      throw new InternalServerErrorException('Failed to fetch style');
    }
  }
}
