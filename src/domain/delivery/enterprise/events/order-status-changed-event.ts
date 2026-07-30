import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { DomainEvent } from '@/core/events/domain-event'
import { Order } from '../entities/order'
import { OrderStatus } from '../entities/value-objects/order-status'

export class OrderStatusChangedEvent implements DomainEvent {
  public ocurredAt: Date
  public order: Order
  public previousStatus: OrderStatus | null

  constructor(order: Order, previousStatus: OrderStatus | null) {
    this.order = order
    this.previousStatus = previousStatus
    this.ocurredAt = new Date()
  }

  getAggregateId(): UniqueEntityID {
    return this.order.id
  }
}
