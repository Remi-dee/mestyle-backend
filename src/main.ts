import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import { User } from './user/schemas/user.schema';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Parse cookies so auth can read the httpOnly access_token / refresh_token.
  app.use(cookieParser());

  const config = new DocumentBuilder()
    .setTitle('MeStyle API')
    .setDescription('API documentation for MeStyle')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [User], // Add your models explicitly if needed
  });
  SwaggerModule.setup('api/docs', app, document);
  app.useGlobalPipes(new ValidationPipe());

  app.enableCors({
    origin: 'http://localhost:3000',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });

  app.listen(4000, () => console.log(`Server started on port 4000`));
}
bootstrap();
