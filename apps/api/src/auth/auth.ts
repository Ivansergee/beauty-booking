import { randomUUID } from 'node:crypto';
import { APIError, betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { phoneNumber } from 'better-auth/plugins';
import type { PrismaClient } from '../generated/prisma/client.js';
import { sendOtp } from './send-otp.js';
import { normalizePhoneNumber } from '../common/utils/normalize-phone-number.js';
import { createAuthMiddleware } from 'better-auth/api';
import { tryConsumeOtpAttempt } from './try-consume-otp-attempt.js';

export function createAuth(prisma: PrismaClient) {
  return betterAuth({
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
    trustedOrigins: ['http://localhost:3000', 'http://localhost:3001'],
    plugins: [
      phoneNumber({
        requireVerification: true,
        sendOTP: sendOtp,
        signUpOnVerification: {
          getTempEmail: () => `${randomUUID()}@placeholder.invalid`,
          getTempName: () => 'User',
        },
      }),
    ],
    advanced: {
      ipAddress: {
        ipAddressHeaders: ['x-client-ip'],
      },
    },
    rateLimit: {
      enabled: true,
      storage: 'memory',
      customRules: {
        '/phone-number/send-otp': {
          window: 600,
          max: 5,
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (
          ctx.path !== '/phone-number/send-otp' &&
          ctx.path !== '/phone-number/verify'
        ) {
          return;
        }

        const phoneNumber =
          typeof ctx.body?.phoneNumber === 'string'
            ? normalizePhoneNumber(ctx.body.phoneNumber)
            : null;

        if (!phoneNumber) {
          throw new APIError('BAD_REQUEST', {
            message: 'Invalid phone number',
          });
        }

        if (ctx.path === '/phone-number/send-otp') {
          const allowed = await tryConsumeOtpAttempt(prisma, phoneNumber);

          if (!allowed) {
            throw new APIError('TOO_MANY_REQUESTS', {
              message: 'Too many OTP requests. Please try again later.',
            });
          }
        }

        return {
          context: {
            body: { ...ctx.body, phoneNumber },
          },
        };
      }),
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
