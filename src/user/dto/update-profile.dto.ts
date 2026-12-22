import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Fields a user may change on their own profile. Deliberately narrow — it does
 * NOT allow email/password/username changes, which must go through dedicated
 * flows. Only the generated-avatar seed is editable here for now.
 */
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  avatarSeed?: string;
}
