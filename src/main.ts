import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Enable global validation pipe for DTO validation
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  // Increase body payload limits to handle base64 image uploads
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ limit: '50mb', extended: true }));

  // Serve static assets from public folder
  app.useStaticAssets(join(__dirname, '..', 'public'));

  // Configure EJS view engine
  const viewsPath = join(__dirname, 'views', 'templates');
  const srcViewsPath = join(__dirname, '..', 'src', 'views', 'templates');

  app.setBaseViewsDir([viewsPath, srcViewsPath]);
  app.setViewEngine('ejs');

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`🚀 Landing Page Server is running on: http://localhost:${port}`);
  logger.log(`📊 Admin Panel available at: http://localhost:${port}/admin?key=${process.env.ADMIN_KEY || 'admin123'}`);
}
bootstrap();
