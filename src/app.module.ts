import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserController } from './user/user.controller';

import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import { StyleModule } from './styleContent/styleContent.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Makes the configuration available globally
      envFilePath: '.env', // Path to the .env file
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI),
    UserModule,
    AuthModule,
    MongooseModule.forRoot(
      'mongodb+srv://<username>:<password>@cluster.mongodb.net/myDatabase',
    ),
    StyleModule,
  ],

  controllers: [AppController, UserController],
  providers: [AppService],
})
export class AppModule {}
