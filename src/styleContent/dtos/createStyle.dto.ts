import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateStyleDto {
  @IsString()
  readonly title: string;

  @IsString()
  readonly description: string;

  @IsString()
  readonly imageUrl: string;

  @IsArray()
  @IsOptional()
  readonly tags?: string[];
}
