import { Injectable } from '@nestjs/common'
import { Either, right } from '@/core/either'
import { Order } from '../../enterprise/entities/order'
import { OrdersRepository } from '../repositories/orders-repository'

export const DEFAULT_NEARBY_DISTANCE_IN_KM = 5

export interface FetchNearbyOrdersUseCaseRequest {
  latitude: number
  longitude: number
  distanceInKm?: number
}

export type FetchNearbyOrdersUseCaseResponse = Either<
  null,
  {
    orders: Order[]
  }
>

@Injectable()
export class FetchNearbyOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute({
    latitude,
    longitude,
    distanceInKm,
  }: FetchNearbyOrdersUseCaseRequest): Promise<FetchNearbyOrdersUseCaseResponse> {
    const orders = await this.ordersRepository.findManyNearby({
      latitude,
      longitude,
      distanceInKm: distanceInKm ?? DEFAULT_NEARBY_DISTANCE_IN_KM,
    })

    return right({ orders })
  }
}
