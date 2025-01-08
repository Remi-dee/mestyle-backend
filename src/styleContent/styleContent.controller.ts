import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { StyleService } from './styleContent.services';
import { CreateStyleDto } from './dtos/createStyle.dto';

@Controller('styles')
export class StyleController {
  constructor(private readonly styleService: StyleService) {}

  @Get('random')
  async getRandomStyles(@Query('limit') limit: string) {
    const max = parseInt(limit, 10) || 10; // Default to 10 if limit is not provided
    return this.styleService.getRandomStyles(max);
  }

  @Post('create')
  async createStyle(@Body() createStyleDto: CreateStyleDto) {
    return this.styleService.createStyle(createStyleDto);
  }
}
