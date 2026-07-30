import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { memoryStorage } from 'multer'
import { z } from 'zod'
import { CreateOrderUseCase } from '@/domain/delivery/application/use-cases/create-order'
import { DeleteOrderUseCase } from '@/domain/delivery/application/use-cases/delete-order'
import { DeliverOrderUseCase } from '@/domain/delivery/application/use-cases/deliver-order'
import { EditOrderUseCase } from '@/domain/delivery/application/use-cases/edit-order'
import { FetchNearbyOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-nearby-orders'
import { FetchOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-orders'
import { GetOrderByIdUseCase } from '@/domain/delivery/application/use-cases/get-order-by-id'
import { MarkOrderAsWaitingUseCase } from '@/domain/delivery/application/use-cases/mark-order-as-waiting'
import { PickupOrderUseCase } from '@/domain/delivery/application/use-cases/pickup-order'
import { ReturnOrderUseCase } from '@/domain/delivery/application/use-cases/return-order'
import { Uploader } from '@/domain/delivery/application/storage/uploader'
import { ORDER_STATUS_VALUES } from '@/domain/delivery/enterprise/entities/value-objects/order-status'
import { CurrentUser } from '@/infra/auth/current-user.decorator'
import { JwtAuthGuard } from '@/infra/auth/jwt-auth.guard'
import type { TokenPayload } from '@/infra/auth/jwt.strategy'
import { Roles } from '@/infra/auth/roles.decorator'
import { RolesGuard } from '@/infra/auth/roles.guard'
import { throwHttpError } from '../errors/throw-http-error'
import { ZodValidationPipe } from '../pipes/zod-validation.pipe'
import { OrderPresenter } from '../presenters/order-presenter'

const createOrderBodySchema = z.object({
  recipientId: z.string().uuid(),
})

const editOrderBodySchema = z.object({
  recipientId: z.string().uuid(),
})

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(ORDER_STATUS_VALUES).optional(),
})

const nearbyQuerySchema = z.object({
  latitude: z.coerce.number().refine((value) => Math.abs(value) <= 90),
  longitude: z.coerce.number().refine((value) => Math.abs(value) <= 180),
  distanceInKm: z.coerce.number().positive().optional(),
})

type CreateOrderBody = z.infer<typeof createOrderBodySchema>
type EditOrderBody = z.infer<typeof editOrderBodySchema>
type PaginationQuery = z.infer<typeof paginationQuerySchema>
type NearbyQuery = z.infer<typeof nearbyQuerySchema>

@Controller('/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(
    private createOrder: CreateOrderUseCase,
    private fetchOrders: FetchOrdersUseCase,
    private getOrderById: GetOrderByIdUseCase,
    private editOrder: EditOrderUseCase,
    private deleteOrder: DeleteOrderUseCase,
    private markOrderAsWaiting: MarkOrderAsWaitingUseCase,
    private pickupOrder: PickupOrderUseCase,
    private deliverOrder: DeliverOrderUseCase,
    private returnOrderUseCase: ReturnOrderUseCase,
    private fetchNearbyOrders: FetchNearbyOrdersUseCase,
    private uploader: Uploader,
  ) {}

  @Post()
  @Roles('ADMIN')
  @HttpCode(201)
  async create(
    @Body(new ZodValidationPipe(createOrderBodySchema)) body: CreateOrderBody,
  ) {
    const result = await this.createOrder.execute(body)

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }

  @Get('/nearby')
  @Roles('DELIVERYMAN', 'ADMIN')
  async nearby(
    @Query(new ZodValidationPipe(nearbyQuerySchema)) query: NearbyQuery,
  ) {
    const result = await this.fetchNearbyOrders.execute(query)

    if (result.isLeft()) {
      throw new BadRequestException('Unable to list nearby orders')
    }

    return { orders: result.value.orders.map(OrderPresenter.toHTTP) }
  }

  @Get()
  @Roles('ADMIN')
  async list(
    @Query(new ZodValidationPipe(paginationQuerySchema)) query: PaginationQuery,
  ) {
    const result = await this.fetchOrders.execute(query)

    if (result.isLeft()) {
      throw new BadRequestException('Unable to list orders')
    }

    return { orders: result.value.orders.map(OrderPresenter.toHTTP) }
  }

  @Get('/:id')
  @Roles('ADMIN', 'DELIVERYMAN')
  async show(@Param('id') orderId: string) {
    const result = await this.getOrderById.execute({ orderId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }

  @Put('/:id')
  @Roles('ADMIN')
  async update(
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(editOrderBodySchema)) body: EditOrderBody,
  ) {
    const result = await this.editOrder.execute({ orderId, ...body })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }

  @Delete('/:id')
  @Roles('ADMIN')
  @HttpCode(204)
  async destroy(@Param('id') orderId: string) {
    const result = await this.deleteOrder.execute({ orderId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }
  }

  @Patch('/:id/waiting')
  @Roles('ADMIN')
  async waiting(@Param('id') orderId: string) {
    const result = await this.markOrderAsWaiting.execute({ orderId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }

  @Patch('/:id/pickup')
  @Roles('DELIVERYMAN')
  async pickup(
    @Param('id') orderId: string,
    @CurrentUser() user: TokenPayload,
  ) {
    const result = await this.pickupOrder.execute({
      orderId,
      deliverymanId: user.sub,
    })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }

  @Patch('/:id/deliver')
  @Roles('DELIVERYMAN')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
    }),
  )
  async deliver(
    @Param('id') orderId: string,
    @CurrentUser() user: TokenPayload,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    const { url } = await this.uploader.upload({
      fileName: file.originalname,
      fileType: file.mimetype,
      body: file.buffer,
    })

    const result = await this.deliverOrder.execute({
      orderId,
      deliverymanId: user.sub,
      photoUrl: url,
    })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }

  @Patch('/:id/return')
  @Roles('ADMIN', 'DELIVERYMAN')
  async markAsReturned(
    @Param('id') orderId: string,
    @CurrentUser() user: TokenPayload,
  ) {
    const result = await this.returnOrderUseCase.execute({
      orderId,
      userId: user.sub,
      userRole: user.role,
    })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { order: OrderPresenter.toHTTP(result.value.order) }
  }
}
