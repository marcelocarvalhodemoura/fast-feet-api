import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { z } from 'zod'
import { EnvService } from '@/infra/env/env.service'

export const tokenPayloadSchema = z.object({
  sub: z.string(),
  role: z.enum(['ADMIN', 'DELIVERYMAN']),
})

export type TokenPayload = z.infer<typeof tokenPayloadSchema>

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(envService: EnvService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: envService.get('JWT_SECRET'),
      algorithms: ['HS256'],
    })
  }

  validate(payload: TokenPayload) {
    return tokenPayloadSchema.parse(payload)
  }
}
