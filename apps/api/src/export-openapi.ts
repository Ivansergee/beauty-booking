import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';
import { createOpenApiDocument } from './openapi.js';

const app = await NestFactory.create(AppModule, new NodeAdapter(), {
  preview: true,
  logger: false,
  abortOnError: false,
});

const document = createOpenApiDocument(app);
await writeFile(
  new URL('../openapi.json', import.meta.url),
  `${JSON.stringify(document, null, 2)}\n`,
);
