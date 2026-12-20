import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { createAuth } from './auth.js';

export const AUTH = Symbol('AUTH');

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: AUTH,
      useFactory: createAuth,
      inject: [PrismaService],
    },
  ],
  exports: [AUTH],
})
export class AuthModule {}
