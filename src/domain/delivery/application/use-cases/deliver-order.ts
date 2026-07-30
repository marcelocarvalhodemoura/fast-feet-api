import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'
import { PhotoRequiredError } from './errors/photo-required-error'

export interface DeliverOrderUseCaseRequest {
  orderId: string
  deliverymanId: string
  photoUrl?: string | null
}

export type DeliverOrderUseCaseResponse = Either<
  | ResourceNotFoundError
  | NotAllowedError
  | OrderNotAvailableError
  | PhotoRequiredError,
  {
    order: Order
  }
>

@Injectable()
export class DeliverOrderUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    orderId,
    deliverymanId,
    photoUrl,
  }: DeliverOrderUseCaseRequest): Promise<DeliverOrderUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId)

    if (!order) {
      return left(new ResourceNotFoundError('Order not found'))
    }

    if (!order.isPickedUp) {
      return left(
        new OrderNotAvailableError(
          'Only orders picked up for delivery can be delivered',
        ),
      )
    }

    if (order.deliverymanId?.toString() !== deliverymanId) {
      return left(
        new NotAllowedError(
          'Only the deliveryman who picked up the order can deliver it',
        ),
      )
    }

    if (!photoUrl) {
      return left(new PhotoRequiredError())
    }

    order.deliver(photoUrl)

    await this.ordersRepository.save(order)

    return right({ order })
  }
}
