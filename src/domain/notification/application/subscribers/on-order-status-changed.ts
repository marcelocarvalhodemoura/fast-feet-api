import { Injectable } from '@nestjs/common'
import { DomainEvents } from '@/core/events/domain-events'
import { EventHandler } from '@/core/events/event-handler'
import { RecipientsRepository } from '@/domain/delivery/application/repositories/recipients-repository'
import {
  ORDER_STATUS_LABELS,
  OrderStatus,
} from '@/domain/delivery/enterprise/entities/value-objects/order-status'
import { OrderStatusChangedEvent } from '@/domain/delivery/enterprise/events/order-status-changed-event'
import { SendNotificationUseCase } from '../use-cases/send-notification'

@Injectable()
export class OnOrderStatusChanged implements EventHandler {
  constructor(
    private recipientsRepository: RecipientsRepository,
    private sendNotification: SendNotificationUseCase,
  ) {
    this.setupSubscriptions()
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.sendOrderStatusNotification.bind(this),
      OrderStatusChangedEvent.name,
    )
  }

  private buildContent(status: OrderStatus, previousStatus: OrderStatus | null) {
    const label = ORDER_STATUS_LABELS[status]

    if (!previousStatus) {
      return `Uma nova encomenda foi criada para você. Situação atual: "${label}".`
    }

    return `A situação da sua encomenda mudou de "${ORDER_STATUS_LABELS[previousStatus]}" para "${label}".`
  }

  private async sendOrderStatusNotification({
    order,
    previousStatus,
  }: OrderStatusChangedEvent) {
    const recipient = await this.recipientsRepository.findById(
      order.recipientId.toString(),
    )

    if (!recipient) {
      return
    }

    await this.sendNotification.execute({
      recipientId: recipient.id.toString(),
      title: `Encomenda ${order.id.toString().slice(0, 8)}: ${ORDER_STATUS_LABELS[order.status]}`,
      content: this.buildContent(order.status, previousStatus),
    })
  }
}
