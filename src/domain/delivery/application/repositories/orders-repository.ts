import { PaginationParams } from '@/core/repositories/pagination-params'
import { Order } from '../../enterprise/entities/order'
import { OrderStatus } from '../../enterprise/entities/value-objects/order-status'

export interface FindManyNearbyParams {
  latitude: number
  longitude: number
  distanceInKm: number
}

export interface FindManyOrdersFilters extends PaginationParams {
  status?: OrderStatus
}

export abstract class OrdersRepository {
  abstract findById(id: string): Promise<Order | null>
  abstract findMany(params: FindManyOrdersFilters): Promise<Order[]>
  abstract findManyByDeliverymanId(
    deliverymanId: string,
    params: FindManyOrdersFilters,
  ): Promise<Order[]>
  abstract findManyNearby(params: FindManyNearbyParams): Promise<Order[]>
  abstract create(order: Order): Promise<void>
  abstract save(order: Order): Promise<void>
  abstract delete(order: Order): Promise<void>
}
