import 'dotenv/config';
import { createAuth } from './src/auth/auth.js';
import { PrismaService } from './src/prisma/prisma.service.js';

export const auth = createAuth(new PrismaService());
