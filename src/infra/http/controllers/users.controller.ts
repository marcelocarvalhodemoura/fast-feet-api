import { Body, Controller, HttpCode, Param, Patch, UseGuards } from '@nestjs/common'
import { z } from 'zod'
import { ChangeUserPasswordUseCase } from '@/domain/delivery/application/use-cases/change-user-password'
import { JwtAuthGuard } from '@/infra/auth/jwt-auth.guard'
import { Roles } from '@/infra/auth/roles.decorator'
import { RolesGuard } from '@/infra/auth/roles.guard'
import { throwHttpError } from '../errors/throw-http-error'
import { ZodValidationPipe } from '../pipes/zod-validation.pipe'
import { UserPresenter } from '../presenters/user-presenter'

const changePasswordBodySchema = z.object({
  password: z.string().min(6),
})

type ChangePasswordBody = z.infer<typeof changePasswordBodySchema>

@Controller('/users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private changeUserPassword: ChangeUserPasswordUseCase) {}

  @Patch('/:id/password')
  @Roles('ADMIN')
  @HttpCode(200)
  async changePassword(
    @Param('id') userId: string,
    @Body(new ZodValidationPipe(changePasswordBodySchema))
    body: ChangePasswordBody,
  ) {
    const result = await this.changeUserPassword.execute({
      userId,
      password: body.password,
    })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { user: UserPresenter.toHTTP(result.value.user) }
  }
}
