import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = new Logger('Bootstrap');
  const frontendPath = join(process.cwd(), 'public');

  // Trust the first reverse proxy hop (for example Nginx on a VPS) so
  // req.ip and forwarded protocol are resolved from X-Forwarded-* headers.
  app.set('trust proxy', 1);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  app.setGlobalPrefix('api');

  // The production Docker image copies the compiled Vue app to /app/public.
  // Do not enable this locally unless that directory exists; Vite remains the
  // development server in that case.
  if (existsSync(frontendPath)) {
    app.useStaticAssets(frontendPath)
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(join(frontendPath, 'index.html'));
      }
      next();
    });
  }

  const port = process.env.PORT || 8000;
  await app.listen(port);
  logger.log(`Server running on http://localhost:${port}`);
}
bootstrap();
