import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStyleDto {
  @ApiProperty({ description: 'Title of the style' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Description of the style' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Alt text for accessibility' })
  @IsString()
  @IsOptional()
  altText?: string;

  @ApiPropertyOptional({ description: 'Season of the style' })
  @IsString()
  season: string;

  @ApiPropertyOptional({ description: 'Occasions for the style', type: [String] })
  @IsOptional()
  @IsString({ each: true })
  occasions: string[];

  @ApiPropertyOptional({ description: 'Categories of the style', type: [String] })
  @IsOptional()
  @IsString({ each: true })
  categories: string[];

  @ApiPropertyOptional({ description: 'Tags for the style', type: [String] })
  @IsOptional()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Price range of the style' })
  @IsString()
  @IsOptional()
  priceRange: string;

  @ApiPropertyOptional({ description: 'Additional images URLs', type: [String] })
  @IsString({ each: true })
  @IsOptional()
  additionalImages?: string[];
}
