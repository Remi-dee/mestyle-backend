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

  // Expose Swagger only outside production so the API surface isn't public in prod.
  if (process.env.NODE_ENV !== 'production') {
    const document = SwaggerModule.createDocument(app, config, {
      extraModels: [User], // Add your models explicitly if needed
    });
    SwaggerModule.setup('api/docs', app, document);
  }
  app.useGlobalPipes(new ValidationPipe());

  // Allowed origins come from env (comma-separated) so prod domains work;
  // falls back to the local frontend for development.
  const corsOrigins = (
    process.env.CORS_ORIGINS ||
    process.env.FRONTEND_URL ||
    'http://localhost:3000'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });

  // Hosts (Render, Railway, Fly, etc.) inject PORT; fall back to 4000 locally.
  const port = process.env.PORT ?? 4000;
  app.listen(port, () => console.log(`Server started on port ${port}`));
}
bootstrap();
