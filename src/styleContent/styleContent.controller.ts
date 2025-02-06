import {
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { StyleService } from './styleContent.services';
import { CreateStyleDto } from './dtos/createStyle.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';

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
  @ApiOperation({ summary: 'Create a new style entry' })
  @ApiBody({ type: CreateStyleDto })
  @ApiResponse({
    status: 201,
    description: 'The style entry has been created successfully.',
    schema: {
      example: {
        status: 'success',
        message: 'Style created successfully',
        data: {
          id: '63f2e29c9e7b8e1c3c9a64e2',
          title: 'Summer Fashion Trends',
          description: 'A collection of trending summer outfits.',
          imageUrl: 'https://example.com/images/summer-fashion.jpg',
          tags: ['summer', 'fashion', 'trends'],
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    schema: {
      example: {
        status: 'error',
        message: 'Validation failed',
        errors: {
          title: 'Title must be a string',
          imageUrl: 'Image URL must be a string',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server Error',
    schema: {
      example: {
        status: 'error',
        message: 'An unexpected error occurred.',
      },
    },
  })
  async createStyle(@Body() createStyleDto: CreateStyleDto) {
    try {
      return await this.styleService.createStyle(createStyleDto);
    } catch (error) {
      console.log('Error creating style:', error);
      console.error('Error creating style:', error);
      throw new InternalServerErrorException('Failed to create style');
    }
  }

  @Get('detail/:id')
  async getStyleById(@Param('id') id: string) {
    try {
      return await this.styleService.getStyleById(id);
    } catch (error) {
      console.error('Error in getStyleById:', error);
      throw new InternalServerErrorException('Failed to fetch style by id');
    }
  }
}
