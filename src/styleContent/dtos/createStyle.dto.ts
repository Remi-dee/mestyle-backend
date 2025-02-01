import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateStyleDto {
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

  @ApiPropertyOptional({
    description: 'The icon of the poster',
    example: 'https://example.com/icons/poster-icon.png',
  })
  @IsString()
  @IsOptional()
  readonly posterIcon?: string;

  @ApiPropertyOptional({
    description: 'The name of the poster',
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  readonly posterName?: string;

  @ApiPropertyOptional({
    description: 'The age group associated with the style',
    example: ['teen', 'adult'],
  })
  @IsArray()
  @IsOptional()
  readonly ageGroup?: string[];

  @ApiPropertyOptional({
    description: 'The color preferences for the style',
    example: ['red', 'blue', 'green'],
  })
  @IsArray()
  @IsOptional()
  readonly colorPreference?: string[];

  @ApiPropertyOptional({
    description: 'The display name for the style',
    example: 'Trendy Summer Wear',
  })
  @IsString()
  @IsOptional()
  readonly displayName?: string;

  @ApiPropertyOptional({
    description: 'The gender group associated with the style',
    example: ['male', 'female'],
  })
  @IsArray()
  @IsOptional()
  readonly gender?: string[];

  @ApiPropertyOptional({
    description: 'The height group associated with the style',
    example: ['short', 'average', 'tall'],
  })
  @IsArray()
  @IsOptional()
  readonly heightGroup?: string[];

  @ApiPropertyOptional({
    description: 'The skin tone group associated with the style',
    example: ['fair', 'medium', 'dark'],
  })
  @IsArray()
  @IsOptional()
  readonly skinTone?: string[];

  @ApiPropertyOptional({
    description: 'The title for the uploaded style content',
    example: 'Cool Summer Look',
  })
  @IsString()
  @IsOptional()
  readonly uploadTitle?: string;

  @ApiPropertyOptional({
    description: 'The occasion for which the style is suitable',
    example: 'Wedding',
  })
  @IsString()
  @IsOptional()
  readonly occassion?: string;

  @ApiPropertyOptional({
    description: 'The alternative text for the image',
    example: 'A trendy summer outfit',
  })
  @IsString()
  @IsOptional()
  readonly altText?: string;

  @ApiPropertyOptional({
    description: 'The body shapes for which the style is suitable',
    example: ['slim', 'curvy'],
  })
  @IsArray()
  @IsOptional()
  readonly bodyShape?: string[];

  @ApiProperty({
    description: "The URL of the owner's image representing the style",
    example: 'https://example.com/images/summer-fashion.jpg',
  })
  ownerImage: string;

  @ApiProperty({
    description: 'The username of the owner representing the style',
    example: 'Fashion Killer',
  })
  @IsString()
  ownerName: string;
}
