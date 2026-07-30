import { beforeEach, describe, expect, it } from 'vitest'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { makeOrder } from 'test/factories/make-order'
import { makeUser } from 'test/factories/make-user'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'
import { PickupOrderUseCase } from './pickup-order'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let usersRepository: InMemoryUsersRepository
let sut: PickupOrderUseCase

describe('Pickup order', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    usersRepository = new InMemoryUsersRepository()
    sut = new PickupOrderUseCase(ordersRepository, usersRepository)
  })

  it('should be able to pick up a waiting order', async () => {
    const deliveryman = makeUser()
    const order = makeOrder({ status: 'WAITING' })

    await usersRepository.create(deliveryman)
    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliveryman.id.toString(),
    })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items[0].status).toBe('PICKED_UP')
    expect(ordersRepository.items[0].deliverymanId?.toString()).toBe(
      deliveryman.id.toString(),
    )
    expect(ordersRepository.items[0].pickedUpAt).toBeInstanceOf(Date)
  })

  it('should not be able to pick up an order that is not waiting', async () => {
    const deliveryman = makeUser()
    const order = makeOrder({ status: 'PENDING' })

    await usersRepository.create(deliveryman)
    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliveryman.id.toString(),
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(OrderNotAvailableError)
  })

  it('should not be able to pick up an order with a deliveryman that does not exist', async () => {
    const order = makeOrder({ status: 'WAITING' })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: 'non-existing-deliveryman',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(ResourceNotFoundError)
  })
})
