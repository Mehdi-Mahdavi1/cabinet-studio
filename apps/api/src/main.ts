import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { join, resolve } from 'path';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );

  // Uploaded + generated images are served as static files.
  const uploadDir = resolve(process.env.UPLOAD_DIR ?? './uploads');
  app.useStaticAssets(uploadDir, {
    prefix: '/files/',
    maxAge: '7d',
    index: false,
  });

  await app.listen(Number(process.env.PORT ?? 4000));
}
bootstrap();
