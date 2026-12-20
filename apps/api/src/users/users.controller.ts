import { Controller, Get, Header } from '@nestjs/common';
import { ApiCookieAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { Auth } from '../auth/auth.js';
import { MeResponseDto } from './dto/me-response.dto.js';

@Controller('users')
export class UsersController {
  /** Get the currently authenticated user. */
  @Get('me')
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Missing or invalid session' })
  @Header('Cache-Control', 'no-store')
  getMe(@Session() { user }: UserSession<Auth>): MeResponseDto {
    return {
      id: user.id,
      phoneNumber: user.phoneNumber ?? null,
      phoneNumberVerified: user.phoneNumberVerified ?? false,
    };
  }
}
