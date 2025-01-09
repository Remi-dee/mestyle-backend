import {
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  Post,
  Query,
} from '@nestjs/common';
import { StyleService } from './styleContent.services';
import { CreateStyleDto } from './dtos/createStyle.dto';

@Controller('styles')
export class StyleController {
  constructor(private readonly styleService: StyleService) {}

  @Get('random')
  async getRandomStyles(@Query('limit') limit: string) {
    try {
      const max = parseInt(limit, 10) || 10; // Default to 10 if limit is not provided
      return await this.styleService.getRandomStyles(max);
    } catch (error) {
      console.log('Error fetching random styles:', error);
      console.error('Error fetching random styles:', error);
      throw new InternalServerErrorException('Failed to fetch random styles');
    }
  }

  @Post('create')
  async createStyle(@Body() createStyleDto: CreateStyleDto) {
    try {
      return await this.styleService.createStyle(createStyleDto);
    } catch (error) {
      console.log('Error creating style:', error);
      console.error('Error creating style:', error);
      throw new InternalServerErrorException('Failed to create style');
    }
  }
}
