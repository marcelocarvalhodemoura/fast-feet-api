import { Body, Controller, HttpCode, Post } from '@nestjs/common'
import { z } from 'zod'
import { AuthenticateUseCase } from '@/domain/delivery/application/use-cases/authenticate'
import { throwHttpError } from '../errors/throw-http-error'
import { ZodValidationPipe } from '../pipes/zod-validation.pipe'

const authenticateBodySchema = z.object({
  cpf: z.string().min(11).max(14),
  password: z.string().min(6),
})

type AuthenticateBody = z.infer<typeof authenticateBodySchema>

@Controller('/sessions')
export class AuthenticateController {
  constructor(private authenticate: AuthenticateUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Body(new ZodValidationPipe(authenticateBodySchema))
    body: AuthenticateBody,
  ) {
    const result = await this.authenticate.execute(body)

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { access_token: result.value.accessToken }
  }
}
