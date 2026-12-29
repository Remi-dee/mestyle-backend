import {
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  Param,
  Post,
  Query,
  Req,
  UseInterceptors,
  UploadedFiles,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { StyleService } from './styleContent.services';
import { CreateStyleDto } from './dtos/createStyle.dto';
import { ApiBody, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { FilesInterceptor } from '@nestjs/platform-express';

@Controller('styles')
export class StyleController {
  constructor(private readonly styleService: StyleService) {}

  @Get('random')
  async getRandomStyles(@Query('limit') limit: string) {
    try {
      const max = parseInt(limit, 10) || 10;
      return await this.styleService.getRandomStyles(max);
    } catch (error) {
      console.error('Error fetching random styles:', error);
      throw new InternalServerErrorException('Failed to fetch random styles');
    }
  }

  @Get('feed')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Persona-matched feed of looks for the current user',
  })
  async getFeed(
    @Req() req: Request,
    @Query('limit') limit: string,
    @Query('page') page: string,
  ) {
    try {
      const userId = (req.user as any).sub;
      return await this.styleService.getFeed(
        userId,
        parseInt(limit, 10) || 20,
        parseInt(page, 10) || 1,
      );
    } catch (error) {
      console.error('Error fetching feed:', error);
      throw new InternalServerErrorException('Failed to fetch feed');
    }
  }

  @Post('create')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new style entry' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        altText: { type: 'string' },
        season: { type: 'string' },
        occasions: { type: 'array', items: { type: 'string' } },
        categories: { type: 'array', items: { type: 'string' } },
        tags: { type: 'array', items: { type: 'string' } },
        priceRange: { type: 'string' },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files', 10))
  async createStyle(
    @Body() createStyleDto: CreateStyleDto,
    @Req() req: Request,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      const userId = (req.user as any).sub;
      return await this.styleService.createStyle(createStyleDto, userId, files);
    } catch (error) {
      console.error('Error creating style:', error);
      throw new InternalServerErrorException('Failed to create style');
    }
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Looks created by the current user" })
  async getMyStyles(@Req() req: Request) {
    try {
      const userId = (req.user as any).sub;
      return await this.styleService.getMyStyles(userId);
    } catch (error) {
      console.error('Error fetching user styles:', error);
      throw new InternalServerErrorException('Failed to fetch your styles');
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

  @Get('seller/:username')
  @ApiOperation({ summary: "A seller's public storefront + their looks" })
  async getSeller(@Param('username') username: string) {
    return await this.styleService.getSellerStorefront(username);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a style entry' })
  async deleteStyle(@Param('id') id: string) {
    try {
      await this.styleService.deleteStyle(id);
      return { message: 'Style deleted successfully' };
    } catch (error) {
      console.error('Error deleting style:', error);
      throw new InternalServerErrorException('Failed to delete style');
    }
  }
}
