import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { AppModule } from './app.module';
import { GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';
import { UploadsService } from './uploads/uploads.service';

async function bootstrap() {
  const logger = new Logger('QueloBootstrap');
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const port = Number(config.get<string>('PORT') || 8080);
  const frontendOrigin = config.get<string>('FRONTEND_ORIGIN') || 'http://localhost:5173';

  app.setGlobalPrefix('api');
  const uploadsService = app.get(UploadsService);
  app.use(
    '/uploads',
    express.static(uploadsService.getUploadRoot(), {
      maxAge: '7d',
      fallthrough: false,
    }),
  );
  app.enableCors({
    origin: [frontendOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('quelo API')
    .setDescription(
      'quelo — Connect. Access. Belong. NestJS + TypeScript + Prisma backend powering SmartQueue, Lost & Found, Live Bus Tracking, Institutions, and Platform Administration.',
    )
    .setVersion('2.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('swagger-ui', app, document);

  await app.listen(port);
  logger.log(`quelo NestJS backend running on http://localhost:${port}/api`);
  logger.log(`Swagger API docs available at http://localhost:${port}/swagger-ui`);
}

bootstrap();
