import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Style } from './schemas/styleContent.schema';
import { CreateStyleDto } from './dtos/createStyle.dto';

@Injectable()
export class StyleService {
  constructor(@InjectModel(Style.name) private styleModel: Model<Style>) {}

  // Fetch random styles
  async getRandomStyles(limit: number): Promise<Style[]> {
    return this.styleModel.aggregate([{ $sample: { size: limit } }]).exec();
  }

  // Create a new style
  async createStyle(createStyleDto: CreateStyleDto): Promise<Style> {
    const newStyle = new this.styleModel(createStyleDto);
    return newStyle.save();
  }
}
