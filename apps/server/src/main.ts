import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { mw as requestIpMw } from 'request-ip';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionsFilter } from './common/filters/http-exceptions-filter';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { WsAdapter } from '@nestjs/platform-ws';

const logger = new Logger('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    cors: true, // Enable CORS support
    bodyParser: false,
  });

  app.enableCors({
    credentials: true,
    origin: String(process.env.CORS_ORIGINS)
      ?.split(',')
      .map((origin) => origin.trim()),
  });

  // Configure WebSocket adapter
  app.useWebSocketAdapter(new WsAdapter(app));

  app.use((req, _res, next) => {
    logger.log(`Incoming request: ${req.method} ${req.originalUrl}`);
    next();
  });

  const config = app.get(ConfigService);
  // Configure request rate limiting
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 1000, // Allow at most 1000 requests per 15-minute window
    }),
  );
  // Set API prefix
  const prefix = config.get<string>('app.prefix');

  const rootPath = process.cwd();
  const baseDirPath = join(rootPath, config.get('app.file.location'));
  app.useStaticAssets(baseDirPath, {
    prefix: '/profile/',
    maxAge: 86400000 * 365,
  });

  app.setGlobalPrefix(prefix);
  // Enable global validation
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new HttpExceptionsFilter());

  const trustProxyConfig = config.get<string>('app.trustProxy') ?? process.env.TRUST_PROXY ?? '';
  const resolvedTrustProxy = (() => {
    const trimmed = trustProxyConfig.trim();
    if (trimmed) {
      if (trimmed === 'true') return true;
      if (trimmed === 'false') return false;
      if (/^\d+$/.test(trimmed)) return Number(trimmed);
      return trimmed
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
    }
    return process.env.NODE_ENV === 'production' ? 1 : 'loopback';
  })();
  app.set('trust proxy', resolvedTrustProxy);

  // 解析 Cookie，用于访问令牌校验
  app.use(cookieParser());

  // Harden common web security concerns
  // Note: When using the Nest static module in development, keep crossOriginResourcePolicy false to avoid static asset CORS issues
  app.use(
    helmet({
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      crossOriginResourcePolicy: false,
    }),
  );

  const swaggerOptions = new DocumentBuilder()
    .setTitle('Doing-Server')
    .setDescription('Doing-Server 接口文档')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerOptions);
  // Persist the generated OpenAPI specification to disk
  writeFileSync(join(process.cwd(), 'openApi.json'), JSON.stringify(document, null, 2));

  // Documentation path is referenced by downstream features, avoid changing it unless necessary
  // In production, protect this documentation path via a reverse proxy such as nginx
  SwaggerModule.setup(`${prefix}/swagger-ui`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: 'Doing-Server API Docs',
  });

  // Attach middleware to resolve the client's real IP
  app.use(requestIpMw({ attributeName: 'ip' }));
  // Server port
  const port = config.get<number>('app.port') || 8080;
  await app.listen(port);

  const serverUrl = `http://localhost:${port}${prefix}/`;
  const swaggerUrl = `http://localhost:${port}${prefix}/swagger-ui/`;
  const wsUrl = `ws://localhost:${port}/document/collaborate`;

  console.log(
    `🚀 ~ doing-ai server run on \x1B[1;31m${process.env.NODE_ENV}\x1B[0m`,
    '\n',
    'server on',
    `\x1B[36m${serverUrl}\x1B[0m`,
    '\n',
    'swagger api docs',
    `\x1B[36m${swaggerUrl}\x1B[0m`,
    '\n',
    'hocuspocus websocket on',
    `\x1B[36m${wsUrl}\x1B[0m`,
  );
}
bootstrap();
