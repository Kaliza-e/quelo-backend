"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const express = require("express");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const uploads_service_1 = require("./uploads/uploads.service");
async function bootstrap() {
    const logger = new common_1.Logger('QueloBootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const config = app.get(config_1.ConfigService);
    const port = Number(config.get('PORT') || 8080);
    const frontendOrigin = config.get('FRONTEND_ORIGIN') || 'http://localhost:5173';
    app.setGlobalPrefix('api');
    const uploadsService = app.get(uploads_service_1.UploadsService);
    app.use('/uploads', express.static(uploadsService.getUploadRoot(), {
        maxAge: '7d',
        fallthrough: false,
    }));
    app.enableCors({
        origin: [frontendOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalFilters(new http_exception_filter_1.GlobalHttpExceptionFilter());
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('quelo API')
        .setDescription('quelo — Connect. Access. Belong. NestJS + TypeScript + Prisma backend powering SmartQueue, Lost & Found, Live Bus Tracking, Institutions, and Platform Administration.')
        .setVersion('2.0.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('swagger-ui', app, document);
    await app.listen(port);
    logger.log(`quelo NestJS backend running on http://localhost:${port}/api`);
    logger.log(`Swagger API docs available at http://localhost:${port}/swagger-ui`);
}
bootstrap();
//# sourceMappingURL=main.js.map