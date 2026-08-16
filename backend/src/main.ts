import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as fs from 'fs'; 
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization, X-Requested-With',
    credentials: true,
  });

  app.setGlobalPrefix('api');

  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads',
  });

  app.use((req, res, next) => {
    console.log(`[Global Middleware] Incoming Request: ${req.method} ${req.originalUrl}`);
    next();
  });

  const uploadsDir = join(process.cwd(), 'uploads');
  const listingsUploadsDir = join(uploadsDir, 'listings');
  const avatarsUploadsDir = join(uploadsDir, 'avatars');

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  if (!fs.existsSync(listingsUploadsDir)) {
    fs.mkdirSync(listingsUploadsDir);
  }
  if (!fs.existsSync(avatarsUploadsDir)) {
    fs.mkdirSync(avatarsUploadsDir);
  }

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  app.useStaticAssets(uploadsDir, {
    prefix: '/uploads/',
  });

  await app.listen(process.env.PORT || 3000);
}
bootstrap();