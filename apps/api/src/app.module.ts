import { Module } from '@nestjs/common';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import type { Auth } from './auth/auth.js';
import { AUTH, AuthModule } from './auth/auth.module.js';
import { HealthModule } from './health/health.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      // The native Node adapter mounts the auth routes in main.ts.
      disableControllers: true,
      imports: [AuthModule],
      inject: [AUTH],
      useFactory: (auth: Auth) => ({ auth }),
    }),
    HealthModule,
    UsersModule,
  ],
})
export class AppModule {}
