import { Controller, Get, Query } from '@nestjs/common';
import { StyleService } from './styleContent.services';

@Controller('styles')
export class StyleController {
  constructor(private readonly styleService: StyleService) {}

  @Get('random')
  async getRandomStyles(@Query('limit') limit: string) {
    const max = parseInt(limit, 10) || 10; // Default to 10 if limit is not provided
    return this.styleService.getRandomStyles(max);
  }
}
