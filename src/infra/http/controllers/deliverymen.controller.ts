import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { z } from 'zod'
import { CreateDeliverymanUseCase } from '@/domain/delivery/application/use-cases/create-deliveryman'
import { DeleteDeliverymanUseCase } from '@/domain/delivery/application/use-cases/delete-deliveryman'
import { EditDeliverymanUseCase } from '@/domain/delivery/application/use-cases/edit-deliveryman'
import { FetchDeliverymanOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-deliveryman-orders'
import { FetchDeliverymenUseCase } from '@/domain/delivery/application/use-cases/fetch-deliverymen'
import { GetDeliverymanByIdUseCase } from '@/domain/delivery/application/use-cases/get-deliveryman-by-id'
import { ORDER_STATUS_VALUES } from '@/domain/delivery/enterprise/entities/value-objects/order-status'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { JwtAuthGuard } from '@/infra/auth/jwt-auth.guard'
import type { TokenPayload } from '@/infra/auth/jwt.strategy'
import { Roles } from '@/infra/auth/roles.decorator'
import { RolesGuard } from '@/infra/auth/roles.guard'
import { throwHttpError } from '../errors/throw-http-error'
import { ZodValidationPipe } from '../pipes/zod-validation.pipe'
import { OrderPresenter } from '../presenters/order-presenter'
import { UserPresenter } from '../presenters/user-presenter'

const createDeliverymanBodySchema = z.object({
  name: z.string().min(3),
  cpf: z.string().min(11).max(14),
  password: z.string().min(6),
  role: z.enum(['ADMIN', 'DELIVERYMAN']).optional(),
})

const editDeliverymanBodySchema = z.object({
  name: z.string().min(3).optional(),
  cpf: z.string().min(11).max(14).optional(),
  password: z.string().min(6).optional(),
})

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).optional(),
})

const deliverymanOrdersQuerySchema = paginationQuerySchema.extend({
  status: z.enum(ORDER_STATUS_VALUES).optional(),
})

type CreateDeliverymanBody = z.infer<typeof createDeliverymanBodySchema>
type EditDeliverymanBody = z.infer<typeof editDeliverymanBodySchema>
type PaginationQuery = z.infer<typeof paginationQuerySchema>
type DeliverymanOrdersQuery = z.infer<typeof deliverymanOrdersQuerySchema>

@Controller('/deliverymen')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeliverymenController {
  constructor(
    private createDeliveryman: CreateDeliverymanUseCase,
    private fetchDeliverymen: FetchDeliverymenUseCase,
    private getDeliverymanById: GetDeliverymanByIdUseCase,
    private editDeliveryman: EditDeliverymanUseCase,
    private deleteDeliveryman: DeleteDeliverymanUseCase,
    private fetchDeliverymanOrders: FetchDeliverymanOrdersUseCase,
  ) {}

  @Post()
  @Roles('ADMIN')
  @HttpCode(201)
  async create(
    @Body(new ZodValidationPipe(createDeliverymanBodySchema))
    body: CreateDeliverymanBody,
  ) {
    const result = await this.createDeliveryman.execute(body)

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { deliveryman: UserPresenter.toHTTP(result.value.deliveryman) }
  }

  @Get()
  @Roles('ADMIN')
  async list(
    @Query(new ZodValidationPipe(paginationQuerySchema)) query: PaginationQuery,
  ) {
    const result = await this.fetchDeliverymen.execute(query)

    if (result.isLeft()) {
      throw new BadRequestException('Unable to list deliverymen')
    }

    return { deliverymen: result.value.deliverymen.map(UserPresenter.toHTTP) }
  }

  @Get('/:id/orders')
  async listOrders(
    @Param('id') deliverymanId: string,
    @CurrentUser() user: TokenPayload,
    @Query(new ZodValidationPipe(deliverymanOrdersQuerySchema))
    query: DeliverymanOrdersQuery,
  ) {
    const result = await this.fetchDeliverymanOrders.execute({
      deliverymanId,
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

  @Get('/:id')
  @Roles('ADMIN')
  async show(@Param('id') deliverymanId: string) {
    const result = await this.getDeliverymanById.execute({ deliverymanId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { deliveryman: UserPresenter.toHTTP(result.value.deliveryman) }
  }

  @Put('/:id')
  @Roles('ADMIN')
  async update(
    @Param('id') deliverymanId: string,
    @Body(new ZodValidationPipe(editDeliverymanBodySchema))
    body: EditDeliverymanBody,
  ) {
    return this.edit(deliverymanId, body)
  }

  @Patch('/:id')
  @Roles('ADMIN')
  async partialUpdate(
    @Param('id') deliverymanId: string,
    @Body(new ZodValidationPipe(editDeliverymanBodySchema))
    body: EditDeliverymanBody,
  ) {
    return this.edit(deliverymanId, body)
  }

  @Delete('/:id')
  @Roles('ADMIN')
  @HttpCode(204)
  async destroy(@Param('id') deliverymanId: string) {
    const result = await this.deleteDeliveryman.execute({ deliverymanId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }
  }

  private async edit(deliverymanId: string, body: EditDeliverymanBody) {
    const result = await this.editDeliveryman.execute({
      deliverymanId,
      ...body,
    })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { deliveryman: UserPresenter.toHTTP(result.value.deliveryman) }
  }
}
