import { IsString, IsArray, IsOptional, IsNotEmpty } from 'class-validator';

export class CreatePersonaDto {
  @IsString()
  @IsNotEmpty()
  personaName: string;

  @IsString()
  @IsNotEmpty()
  gender: string;

  @IsString()
  @IsNotEmpty()
  ageGroup: string;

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
}
