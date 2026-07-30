import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'

export interface MarkOrderAsWaitingUseCaseRequest {
  orderId: string
}

export type MarkOrderAsWaitingUseCaseResponse = Either<
  ResourceNotFoundError | OrderNotAvailableError,
  {
    order: Order
  }
>

@Injectable()
export class MarkOrderAsWaitingUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    orderId,
  }: MarkOrderAsWaitingUseCaseRequest): Promise<MarkOrderAsWaitingUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId)

    if (!order) {
      return left(new ResourceNotFoundError('Order not found'))
    }

    const canBeMarkedAsWaiting = order.isPending || order.isReturned

    if (!canBeMarkedAsWaiting) {
      return left(
        new OrderNotAvailableError(
          'Only pending or returned orders can be made available for pickup',
        ),
      )
    }

    order.markAsWaiting()

    await this.ordersRepository.save(order)

    return right({ order })
  }
}
