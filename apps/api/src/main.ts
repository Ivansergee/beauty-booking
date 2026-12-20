import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';
import { SwaggerModule } from '@nestjs/swagger';
import { createOpenApiDocument } from './openapi.js';
import { AUTH } from './auth/auth.module.js';
import { Auth } from './auth/auth.js';
import { toNodeHandler } from 'better-auth/node';

async function bootstrap() {
  const adapter = new NodeAdapter();
  const app = await NestFactory.create(AppModule, adapter);

  app.enableShutdownHooks();

  if (process.env.NODE_ENV !== 'production') {
    app.enableCors({
      origin: ['http://localhost:3000', 'http://localhost:3001'],
      credentials: true,
    });

    SwaggerModule.setup('docs', app, () => createOpenApiDocument(app), {
      jsonDocumentUrl: 'openapi.json',
    });
  }

  const auth = app.get<Auth>(AUTH);
  const handleAuth = toNodeHandler(auth);

  adapter.all('/api/auth/*path', (req, res) => {
    req.headers['x-client-ip'] = req.socket.remoteAddress;
    return handleAuth(req, res);
  });

  await app.listen(process.env.PORT ?? 3002);
}

await bootstrap();
