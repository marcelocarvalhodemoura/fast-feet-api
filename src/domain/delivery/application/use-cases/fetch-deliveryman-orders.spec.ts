import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { makeOrder } from 'test/factories/make-order'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { FetchDeliverymanOrdersUseCase } from './fetch-deliveryman-orders'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let sut: FetchDeliverymanOrdersUseCase

const deliverymanId = new UniqueEntityID()
const otherDeliverymanId = new UniqueEntityID()

describe('Fetch deliveryman orders', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new FetchDeliverymanOrdersUseCase(ordersRepository)
  })

  it('should be able to list only its own deliveries', async () => {
    await ordersRepository.create(
      makeOrder({ deliverymanId, status: 'PICKED_UP' }),
    )
    await ordersRepository.create(
      makeOrder({ deliverymanId, status: 'DELIVERED' }),
    )
    await ordersRepository.create(
      makeOrder({ deliverymanId: otherDeliverymanId, status: 'PICKED_UP' }),
    )

    const result = await sut.execute({
      deliverymanId: deliverymanId.toString(),
      requesterId: deliverymanId.toString(),
      requesterRole: 'DELIVERYMAN',
      page: 1,
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.orders).toHaveLength(2)
    }
  })

  it('should be able to filter its own deliveries by status', async () => {
    await ordersRepository.create(
      makeOrder({ deliverymanId, status: 'PICKED_UP' }),
    )
    await ordersRepository.create(
      makeOrder({ deliverymanId, status: 'DELIVERED' }),
    )

    const result = await sut.execute({
      deliverymanId: deliverymanId.toString(),
      requesterId: deliverymanId.toString(),
      requesterRole: 'DELIVERYMAN',
      page: 1,
      status: 'DELIVERED',
    })

    if (result.isRight()) {
      expect(result.value.orders).toHaveLength(1)
      expect(result.value.orders[0].status).toBe('DELIVERED')
    }
  })

  it('should not allow a deliveryman to list the deliveries of another deliveryman', async () => {
    const result = await sut.execute({
      deliverymanId: otherDeliverymanId.toString(),
      requesterId: deliverymanId.toString(),
      requesterRole: 'DELIVERYMAN',
      page: 1,
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(NotAllowedError)
  })

  it('should allow an admin to list the deliveries of any deliveryman', async () => {
    await ordersRepository.create(
      makeOrder({ deliverymanId: otherDeliverymanId, status: 'PICKED_UP' }),
    )

    const result = await sut.execute({
      deliverymanId: otherDeliverymanId.toString(),
      requesterId: 'admin-id',
      requesterRole: 'ADMIN',
      page: 1,
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.orders).toHaveLength(1)
    }
  })
})
