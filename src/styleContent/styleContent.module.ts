import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Style, StyleSchema } from './schemas/styleContent.schema';
import { StyleService } from './styleContent.services';
import { StyleController } from './styleContent.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Style.name, schema: StyleSchema }]),
  ],
  providers: [StyleService],
  controllers: [StyleController],
})
export class StyleModule {}
