import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { makeOrder } from 'test/factories/make-order'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { DeliverOrderUseCase } from './deliver-order'
import { OrderNotAvailableError } from './errors/order-not-available-error'
import { PhotoRequiredError } from './errors/photo-required-error'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let sut: DeliverOrderUseCase

const deliverymanId = new UniqueEntityID()

describe('Deliver order', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new DeliverOrderUseCase(ordersRepository)
  })

  it('should be able to deliver an order with a photo', async () => {
    const order = makeOrder({ status: 'PICKED_UP', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliverymanId.toString(),
      photoUrl: '/uploads/photo.png',
    })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items[0].status).toBe('DELIVERED')
    expect(ordersRepository.items[0].photoUrl).toBe('/uploads/photo.png')
    expect(ordersRepository.items[0].deliveredAt).toBeInstanceOf(Date)
  })

  it('should not be able to deliver an order without a photo', async () => {
    const order = makeOrder({ status: 'PICKED_UP', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliverymanId.toString(),
      photoUrl: null,
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(PhotoRequiredError)
    expect(ordersRepository.items[0].status).toBe('PICKED_UP')
  })

  it('should not be able to deliver an order picked up by another deliveryman', async () => {
    const order = makeOrder({ status: 'PICKED_UP', deliverymanId })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: 'another-deliveryman',
      photoUrl: '/uploads/photo.png',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(NotAllowedError)
  })

  it('should not be able to deliver an order that was not picked up', async () => {
    const order = makeOrder({ status: 'WAITING' })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliverymanId.toString(),
      photoUrl: '/uploads/photo.png',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(OrderNotAvailableError)
  })
})
