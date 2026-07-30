import { DomainEvents } from '@/core/events/domain-events'
import { getDistanceBetweenCoordinates } from '@/core/utils/get-distance-between-coordinates'
import {
  FindManyNearbyParams,
  FindManyOrdersFilters,
  OrdersRepository,
} from '@/domain/delivery/application/repositories/orders-repository'
import { Order } from '@/domain/delivery/enterprise/entities/order'
import { InMemoryRecipientsRepository } from './in-memory-recipients-repository'

export class InMemoryOrdersRepository implements OrdersRepository {
  public items: Order[] = []

  constructor(private recipientsRepository: InMemoryRecipientsRepository) {}

  async findById(id: string): Promise<Order | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findMany({
    page,
    perPage = 20,
    status,
  }: FindManyOrdersFilters): Promise<Order[]> {
    return this.items
      .filter((item) => (status ? item.status === status : true))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice((page - 1) * perPage, page * perPage)
  }

  async findManyByDeliverymanId(
    deliverymanId: string,
    { page, perPage = 20, status }: FindManyOrdersFilters,
  ): Promise<Order[]> {
    return this.items
      .filter((item) => item.deliverymanId?.toString() === deliverymanId)
      .filter((item) => (status ? item.status === status : true))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice((page - 1) * perPage, page * perPage)
  }

  async findManyNearby({
    latitude,
    longitude,
    distanceInKm,
  }: FindManyNearbyParams): Promise<Order[]> {
    const waitingOrders = this.items.filter((item) => item.isWaiting)

    const nearbyOrders: Order[] = []

    for (const order of waitingOrders) {
      const recipient = this.recipientsRepository.items.find((item) =>
        item.id.equals(order.recipientId),
      )

      if (!recipient) {
        continue
      }

      const distance = getDistanceBetweenCoordinates(
        { latitude, longitude },
        { latitude: recipient.latitude, longitude: recipient.longitude },
      )

      if (distance <= distanceInKm) {
        nearbyOrders.push(order)
      }
    }

    return nearbyOrders
  }

  async create(order: Order): Promise<void> {
    this.items.push(order)

    DomainEvents.dispatchEventsForAggregate(order.id)
  }

  async save(order: Order): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(order.id))

    if (index >= 0) {
      this.items[index] = order
    }

    DomainEvents.dispatchEventsForAggregate(order.id)
  }

  async delete(order: Order): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(order.id))
  }
}
