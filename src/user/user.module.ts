// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    // Access tokens are signed/verified with JWT_ACCESS_SECRET. No insecure
    // fallback: if the env var is unset the module has no secret and tokens
    // fail to verify, rather than silently trusting a public string.
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET,
      signOptions: { expiresIn: '15m' },
    }),
  ],

  providers: [UserService, AuthService, JwtAuthGuard],
  controllers: [UserController],
  exports: [UserService, JwtAuthGuard],
})
export class UserModule {}
