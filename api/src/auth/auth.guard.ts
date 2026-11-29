import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import type { Response } from 'express'
import { And, DataSource, LessThanOrEqual, MoreThan } from 'typeorm'
import { unauthorized } from '../common/errors'
import {
  hashToken,
  readCookie,
  sessionCookie,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
} from '../common/security'
import { SessionEntity } from '../database/entities/session.entity'
import type { AuthenticatedRequest } from './auth.types'

const SESSION_REFRESH_INTERVAL_MS = 60 * 60 * 1000

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp()
    const request = http.getRequest<AuthenticatedRequest>()
    const token = readCookie(request, SESSION_COOKIE)
    if (!token) throw unauthorized()
    const sessions = this.dataSource.getRepository(SessionEntity)
    const session = await sessions.findOne({
      where: { tokenHash: hashToken(token) },
      relations: { user: { camping: true } },
    })
    const now = new Date()
    if (
      !session ||
      session.expiresAt <= now ||
      !session.user.enabled ||
      !session.user.camping
    )
      throw unauthorized()
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000)
    if (
      expiresAt.getTime() - session.expiresAt.getTime() >=
      SESSION_REFRESH_INTERVAL_MS
    ) {
      // Compare the stored expiry so concurrent requests cannot shorten a renewal.
      await sessions.update(
        {
          id: session.id,
          expiresAt: And(
            MoreThan(now),
            LessThanOrEqual(
              new Date(expiresAt.getTime() - SESSION_REFRESH_INTERVAL_MS),
            ),
          ),
        },
        { expiresAt },
      )
      http.getResponse<Response>().append('Set-Cookie', sessionCookie(token))
    }
    request.auth = { user: session.user, camping: session.user.camping }
    return true
  }
}
