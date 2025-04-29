import { IsString, IsArray, IsOptional, IsBoolean } from 'class-validator';

export class UpdatePersonaDto {
  @IsString()
  @IsOptional()
  personaName?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  ageGroup?: string;

  @IsArray()
  @IsOptional()
  occasion?: string[];

  @IsArray()
  @IsOptional()
  colorPreference?: string[];

  @IsString()
  @IsOptional()
  bodyShape?: string;

  @IsString()
  @IsOptional()
  skinTone?: string;

  @IsString()
  @IsOptional()
  heightGroup?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
