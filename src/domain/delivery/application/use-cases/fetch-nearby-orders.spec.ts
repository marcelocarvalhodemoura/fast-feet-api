import { beforeEach, describe, expect, it } from 'vitest'
import { FetchNearbyOrdersUseCase } from './fetch-nearby-orders'
import { ORDER_STATUS } from '../../enterprise/entities/value-objects/order-status'
import { InMemoryOrdersRepository } from '../../../../../test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from '../../../../../test/repositories/in-memory-recipients-repository'
import { makeOrder } from '../../../../../test/factories/make-order'
import { makeRecipient } from '../../../../../test/factories/make-recipient'

describe('Fetch Nearby Orders Use Case', () => {
  let recipientsRepository: InMemoryRecipientsRepository
  let ordersRepository: InMemoryOrdersRepository
  let sut: FetchNearbyOrdersUseCase

  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new FetchNearbyOrdersUseCase(ordersRepository)
  })

  it('should list waiting orders near the deliveryman location', async () => {
    const nearRecipient = makeRecipient({
      latitude: -23.5613,
      longitude: -46.6565,
    })
    const farRecipient = makeRecipient({
      latitude: -22.9068,
      longitude: -43.1729,
    })

    await recipientsRepository.create(nearRecipient)
    await recipientsRepository.create(farRecipient)

    await ordersRepository.create(
      makeOrder({
        recipientId: nearRecipient.id,
        status: ORDER_STATUS.WAITING,
        waitingAt: new Date(),
      }),
    )
    await ordersRepository.create(
      makeOrder({
        recipientId: farRecipient.id,
        status: ORDER_STATUS.WAITING,
        waitingAt: new Date(),
      }),
    )

    const result = await sut.execute({
      latitude: -23.5614,
      longitude: -46.6566,
      distanceInKm: 5,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.orders).toHaveLength(1)
      expect(result.value.orders[0].recipientId.toString()).toBe(
        nearRecipient.id.toString(),
      )
    }
  })
})
