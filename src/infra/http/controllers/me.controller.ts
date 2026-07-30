import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { z } from 'zod'
import { FetchDeliverymanOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-deliveryman-orders'
import { ORDER_STATUS_VALUES } from '@/domain/delivery/enterprise/entities/value-objects/order-status'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { JwtAuthGuard } from '@/infra/auth/jwt-auth.guard'
import type { TokenPayload } from '@/infra/auth/jwt.strategy'
import { RolesGuard } from '@/infra/auth/roles.guard'
import { throwHttpError } from '../errors/throw-http-error'
import { ZodValidationPipe } from '../pipes/zod-validation.pipe'
import { OrderPresenter } from '../presenters/order-presenter'

const myOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(ORDER_STATUS_VALUES).optional(),
})

type MyOrdersQuery = z.infer<typeof myOrdersQuerySchema>

@Controller('/me')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MeController {
  constructor(private fetchDeliverymanOrders: FetchDeliverymanOrdersUseCase) {}

  @Get('/orders')
  async myOrders(
    @CurrentUser() user: TokenPayload,
    @Query(new ZodValidationPipe(myOrdersQuerySchema)) query: MyOrdersQuery,
  ) {
    const result = await this.fetchDeliverymanOrders.execute({
      deliverymanId: user.sub,
      requesterId: user.sub,
      requesterRole: user.role,
      page: query.page,
      perPage: query.perPage,
      status: query.status,
    })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { orders: result.value.orders.map(OrderPresenter.toHTTP) }
  }
}
