import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { Order } from '../../enterprise/entities/order'
import { USER_ROLE, UserRole } from '../../enterprise/entities/user'
import { OrdersRepository } from '../repositories/orders-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'

export interface ReturnOrderUseCaseRequest {
  orderId: string
  userId: string
  userRole: UserRole
}

export type ReturnOrderUseCaseResponse = Either<
  ResourceNotFoundError | NotAllowedError | OrderNotAvailableError,
  {
    order: Order
  }
>

@Injectable()
export class ReturnOrderUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    orderId,
    userId,
    userRole,
  }: ReturnOrderUseCaseRequest): Promise<ReturnOrderUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId)

    if (!order) {
      return left(new ResourceNotFoundError('Order not found'))
    }

    const isAdmin = userRole === USER_ROLE.ADMIN
    const isOwnDelivery = order.deliverymanId?.toString() === userId

    if (!isAdmin && !isOwnDelivery) {
      return left(
        new NotAllowedError(
          'Only an admin or the deliveryman responsible for the order can return it',
        ),
      )
    }

    if (order.isDelivered || order.isReturned) {
      return left(
        new OrderNotAvailableError(
          'Delivered or already returned orders cannot be returned',
        ),
      )
    }

    order.markAsReturned()

    await this.ordersRepository.save(order)

    return right({ order })
  }
}
