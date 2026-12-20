import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function createOpenApiDocument(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Beauty Booking API')
    .setVersion('0.1.0')
    .addCookieAuth('better-auth.session_token')
    .build();

  return SwaggerModule.createDocument(app, config);
}
