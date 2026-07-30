import { Injectable } from '@nestjs/common'
import { Either, right } from '@/core/either'
import { Order } from '../../enterprise/entities/order'
import { OrderStatus } from '../../enterprise/entities/value-objects/order-status'
import { OrdersRepository } from '../repositories/orders-repository'

export interface FetchOrdersUseCaseRequest {
  page: number
  perPage?: number
  status?: OrderStatus
}

export type FetchOrdersUseCaseResponse = Either<
  null,
  {
    orders: Order[]
  }
>

@Injectable()
export class FetchOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    page,
    perPage,
    status,
  }: FetchOrdersUseCaseRequest): Promise<FetchOrdersUseCaseResponse> {
    const orders = await this.ordersRepository.findMany({
      page,
      perPage,
      status,
    })

    return right({ orders })
  }
}
