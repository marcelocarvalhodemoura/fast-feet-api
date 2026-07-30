import { MockInstance, beforeEach, describe, expect, it, vi } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { DomainEvents } from '@/core/events/domain-events'
import { MarkOrderAsWaitingUseCase } from '@/domain/delivery/application/use-cases/mark-order-as-waiting'
import { makeOrder } from 'test/factories/make-order'
import { makeRecipient } from 'test/factories/make-recipient'
import { FakeNotifier } from 'test/notifier/fake-notifier'
import { InMemoryNotificationsRepository } from 'test/repositories/in-memory-notifications-repository'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import {
  SendNotificationUseCase,
  SendNotificationUseCaseRequest,
  SendNotificationUseCaseResponse,
} from '../use-cases/send-notification'
import { OnOrderStatusChanged } from './on-order-status-changed'
import { waitFor } from 'test/utils/wait-for'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let notificationsRepository: InMemoryNotificationsRepository
let notifier: FakeNotifier
let sendNotificationUseCase: SendNotificationUseCase
let markOrderAsWaiting: MarkOrderAsWaitingUseCase

let sendNotificationExecuteSpy: MockInstance<
  (
    request: SendNotificationUseCaseRequest,
  ) => Promise<SendNotificationUseCaseResponse>
>

describe('On order status changed', () => {
  beforeEach(() => {
    DomainEvents.clearHandlers()
    DomainEvents.clearMarkedAggregates()

    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    notificationsRepository = new InMemoryNotificationsRepository()
    notifier = new FakeNotifier()
    sendNotificationUseCase = new SendNotificationUseCase(
      notificationsRepository,
      notifier,
    )
    markOrderAsWaiting = new MarkOrderAsWaitingUseCase(ordersRepository)

    sendNotificationExecuteSpy = vi.spyOn(sendNotificationUseCase, 'execute')

    new OnOrderStatusChanged(recipientsRepository, sendNotificationUseCase)
  })

  it('should notify the recipient when the order status changes', async () => {
    const recipient = makeRecipient({}, new UniqueEntityID('recipient-1'))
    const order = makeOrder({ recipientId: recipient.id })

    await recipientsRepository.create(recipient)
    await ordersRepository.create(order)

    await markOrderAsWaiting.execute({ orderId: order.id.toString() })

    await waitFor(() => {
      expect(sendNotificationExecuteSpy).toHaveBeenCalled()
    })

    await waitFor(() => {
      expect(notificationsRepository.items).toHaveLength(1)
      expect(notificationsRepository.items[0].recipientId.toString()).toBe(
        'recipient-1',
      )
      expect(notifier.sent).toHaveLength(1)
    })
  })
})
