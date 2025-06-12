import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Style, StyleSchema } from './schemas/styleContent.schema';
import { StyleService } from './styleContent.services';
import { StyleController } from './styleContent.controller';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { AuthModule } from 'src/auth/auth.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Style.name, schema: StyleSchema }]),
    CloudinaryModule,
    AuthModule,
    JwtModule,
  ],
  providers: [StyleService],
  controllers: [StyleController],
})
export class StyleModule {}
