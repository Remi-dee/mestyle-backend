import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateStyleDto {
  @ApiProperty({
    description: 'The title of the content',
    example: 'Summer Fashion Trends',
  })
  @IsString()
  readonly title: string;

  @ApiProperty({
    description: 'A brief description of the content',
    example: 'A collection of trending summer outfits.',
  })
  @IsString()
  readonly description: string;

  @ApiProperty({
    description: 'The URL of the image representing the style',
    example: 'https://example.com/images/summer-fashion.jpg',
  })
  @IsString()
  readonly imageUrl: string;

  @ApiPropertyOptional({
    description: 'An array of tags associated with the style',
    example: ['summer', 'fashion', 'trends'],
  })
  @IsArray()
  @IsOptional()
  readonly tags?: string[];
}
