import { beforeEach, describe, expect, it } from 'vitest'
import { makeOrder } from 'test/factories/make-order'
import { makeRecipient } from 'test/factories/make-recipient'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { FetchNearbyOrdersUseCase } from './fetch-nearby-orders'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let sut: FetchNearbyOrdersUseCase

// Avenida Paulista, São Paulo
const DELIVERYMAN_LOCATION = { latitude: -23.5613, longitude: -46.6565 }

describe('Fetch nearby orders', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new FetchNearbyOrdersUseCase(ordersRepository)
  })

  it('should only return waiting orders within the given distance', async () => {
    const nearbyRecipient = makeRecipient({
      name: 'Nearby',
      latitude: -23.5629,
      longitude: -46.6544,
    })

    // Campinas: ~90 km away
    const farRecipient = makeRecipient({
      name: 'Far away',
      latitude: -22.9099,
      longitude: -47.0626,
    })

    await recipientsRepository.create(nearbyRecipient)
    await recipientsRepository.create(farRecipient)

    const nearbyOrder = makeOrder({
      recipientId: nearbyRecipient.id,
      status: 'WAITING',
    })
    const farOrder = makeOrder({
      recipientId: farRecipient.id,
      status: 'WAITING',
    })
    const nearbyButPendingOrder = makeOrder({
      recipientId: nearbyRecipient.id,
      status: 'PENDING',
    })

    await ordersRepository.create(nearbyOrder)
    await ordersRepository.create(farOrder)
    await ordersRepository.create(nearbyButPendingOrder)

    const result = await sut.execute(DELIVERYMAN_LOCATION)

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.orders).toHaveLength(1)
      expect(result.value.orders[0].id.toString()).toBe(
        nearbyOrder.id.toString(),
      )
    }
  })

  it('should be able to widen the search radius', async () => {
    const farRecipient = makeRecipient({
      latitude: -22.9099,
      longitude: -47.0626,
    })

    await recipientsRepository.create(farRecipient)

    await ordersRepository.create(
      makeOrder({ recipientId: farRecipient.id, status: 'WAITING' }),
    )

    const closeSearch = await sut.execute(DELIVERYMAN_LOCATION)
    const wideSearch = await sut.execute({
      ...DELIVERYMAN_LOCATION,
      distanceInKm: 150,
    })

    if (closeSearch.isRight() && wideSearch.isRight()) {
      expect(closeSearch.value.orders).toHaveLength(0)
      expect(wideSearch.value.orders).toHaveLength(1)
    }
  })
})
