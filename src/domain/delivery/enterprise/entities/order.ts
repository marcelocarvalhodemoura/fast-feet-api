import { AggregateRoot } from '@/core/entities/aggregate-root'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'
import { OrderStatusChangedEvent } from '../events/order-status-changed-event'
import { ORDER_STATUS, OrderStatus } from './value-objects/order-status'

export interface OrderProps {
  recipientId: UniqueEntityID
  deliverymanId?: UniqueEntityID | null
  status: OrderStatus
  photoUrl?: string | null
  waitingAt?: Date | null
  pickedUpAt?: Date | null
  deliveredAt?: Date | null
  returnedAt?: Date | null
  createdAt: Date
}

export class Order extends AggregateRoot<OrderProps> {
  get recipientId() {
    return this.props.recipientId
  }

  set recipientId(recipientId: UniqueEntityID) {
    this.props.recipientId = recipientId
  }

  get deliverymanId() {
    return this.props.deliverymanId ?? null
  }

  get status() {
    return this.props.status
  }

  get photoUrl() {
    return this.props.photoUrl ?? null
  }

  get waitingAt() {
    return this.props.waitingAt ?? null
  }

  get pickedUpAt() {
    return this.props.pickedUpAt ?? null
  }

  get deliveredAt() {
    return this.props.deliveredAt ?? null
  }

  get returnedAt() {
    return this.props.returnedAt ?? null
  }

  get createdAt() {
    return this.props.createdAt
  }

  get isPending() {
    return this.props.status === ORDER_STATUS.PENDING
  }

  get isWaiting() {
    return this.props.status === ORDER_STATUS.WAITING
  }

  get isPickedUp() {
    return this.props.status === ORDER_STATUS.PICKED_UP
  }

  get isDelivered() {
    return this.props.status === ORDER_STATUS.DELIVERED
  }

  get isReturned() {
    return this.props.status === ORDER_STATUS.RETURNED
  }

  markAsWaiting() {
    const previousStatus = this.props.status

    this.props.status = ORDER_STATUS.WAITING
    this.props.waitingAt = new Date()

    this.addDomainEvent(new OrderStatusChangedEvent(this, previousStatus))
  }

  pickUp(deliverymanId: UniqueEntityID) {
    const previousStatus = this.props.status

    this.props.status = ORDER_STATUS.PICKED_UP
    this.props.deliverymanId = deliverymanId
    this.props.pickedUpAt = new Date()

    this.addDomainEvent(new OrderStatusChangedEvent(this, previousStatus))
  }

  deliver(photoUrl: string) {
    const previousStatus = this.props.status

    this.props.status = ORDER_STATUS.DELIVERED
    this.props.photoUrl = photoUrl
    this.props.deliveredAt = new Date()

    this.addDomainEvent(new OrderStatusChangedEvent(this, previousStatus))
  }

  markAsReturned() {
    const previousStatus = this.props.status

    this.props.status = ORDER_STATUS.RETURNED
    this.props.returnedAt = new Date()

    this.addDomainEvent(new OrderStatusChangedEvent(this, previousStatus))
  }

  static create(
    props: Optional<OrderProps, 'createdAt' | 'status'>,
    id?: UniqueEntityID,
  ) {
    const order = new Order(
      {
        ...props,
        status: props.status ?? ORDER_STATUS.PENDING,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )

    const isNewOrder = !id

    if (isNewOrder) {
      order.addDomainEvent(new OrderStatusChangedEvent(order, null))
    }

    return order
  }
}
