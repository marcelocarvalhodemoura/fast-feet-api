import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'
import { UsersRepository } from '../repositories/users-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'

export interface PickupOrderUseCaseRequest {
  orderId: string
  deliverymanId: string
}

export type PickupOrderUseCaseResponse = Either<
  ResourceNotFoundError | OrderNotAvailableError,
  {
    order: Order
  }
>

@Injectable()
export class PickupOrderUseCase {
  constructor(
    private ordersRepository: OrdersRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    orderId,
    deliverymanId,
  }: PickupOrderUseCaseRequest): Promise<PickupOrderUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId)

    if (!order) {
      return left(new ResourceNotFoundError('Order not found'))
    }

    const deliveryman = await this.usersRepository.findById(deliverymanId)

    if (!deliveryman) {
      return left(new ResourceNotFoundError('Deliveryman not found'))
    }

    if (!order.isWaiting) {
      return left(
        new OrderNotAvailableError(
          'Order is not available for pickup, it must be waiting',
        ),
      )
    }

    order.pickUp(new UniqueEntityID(deliverymanId))

    await this.ordersRepository.save(order)

    return right({ order })
  }
}
