import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { makeOrder } from 'test/factories/make-order'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'
import { ReturnOrderUseCase } from './return-order'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let sut: ReturnOrderUseCase

const deliverymanId = new UniqueEntityID()

describe('Return order', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new ReturnOrderUseCase(ordersRepository)
  })

  it('should be able to return an order as an admin', async () => {
    const order = makeOrder({ status: 'PICKED_UP', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      userId: 'any-admin',
      userRole: 'ADMIN',
    })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items[0].status).toBe('RETURNED')
    expect(ordersRepository.items[0].returnedAt).toBeInstanceOf(Date)
  })

  it('should be able to return an order as the responsible deliveryman', async () => {
    const order = makeOrder({ status: 'PICKED_UP', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      userId: deliverymanId.toString(),
      userRole: 'DELIVERYMAN',
    })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items[0].status).toBe('RETURNED')
  })

  it('should not be able to return an order of another deliveryman', async () => {
    const order = makeOrder({ status: 'PICKED_UP', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      userId: 'another-deliveryman',
      userRole: 'DELIVERYMAN',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(NotAllowedError)
  })

  it('should not be able to return an already delivered order', async () => {
    const order = makeOrder({ status: 'DELIVERED', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      userId: 'any-admin',
      userRole: 'ADMIN',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(OrderNotAvailableError)
  })
})
