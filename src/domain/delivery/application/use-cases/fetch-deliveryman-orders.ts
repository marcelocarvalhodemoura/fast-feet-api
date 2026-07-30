import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { Order } from '../../enterprise/entities/order'
import { USER_ROLE, UserRole } from '../../enterprise/entities/user'
import { OrderStatus } from '../../enterprise/entities/value-objects/order-status'
import { OrdersRepository } from '../repositories/orders-repository'

export interface FetchDeliverymanOrdersUseCaseRequest {
  deliverymanId: string
  requesterId: string
  requesterRole: UserRole
  page: number
  perPage?: number
  status?: OrderStatus
}

export type FetchDeliverymanOrdersUseCaseResponse = Either<
  NotAllowedError,
  {
    orders: Order[]
  }
>

@Injectable()
export class FetchDeliverymanOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    deliverymanId,
    requesterId,
    requesterRole,
    page,
    perPage,
    status,
  }: FetchDeliverymanOrdersUseCaseRequest): Promise<FetchDeliverymanOrdersUseCaseResponse> {
    const isAdmin = requesterRole === USER_ROLE.ADMIN

    if (!isAdmin && requesterId !== deliverymanId) {
      return left(
        new NotAllowedError(
          'A deliveryman can only list their own deliveries',
        ),
      )
    }

    const orders = await this.ordersRepository.findManyByDeliverymanId(
      deliverymanId,
      { page, perPage, status },
    )

    return right({ orders })
  }
}
