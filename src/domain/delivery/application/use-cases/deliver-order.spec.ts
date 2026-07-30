import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { DeliverOrderUseCase } from './deliver-order'
import { PhotoRequiredError } from './errors/photo-required-error'
import { ORDER_STATUS } from '../../enterprise/entities/value-objects/order-status'
import { InMemoryOrdersRepository } from '../../../../../test/repositories/in-memory-orders-repository'
import { makeOrder } from '../../../../../test/factories/make-order'

describe('Deliver Order Use Case', () => {
  let ordersRepository: InMemoryOrdersRepository
  let sut: DeliverOrderUseCase

  beforeEach(() => {
    ordersRepository = new InMemoryOrdersRepository()
    sut = new DeliverOrderUseCase(ordersRepository)
  })

  it('should deliver an order with photo when deliveryman owns the pickup', async () => {
    const deliverymanId = new UniqueEntityID()
    const order = makeOrder({
      status: ORDER_STATUS.PICKED_UP,
      deliverymanId,
      pickedUpAt: new Date(),
    })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliverymanId.toString(),
      photoUrl: '/uploads/proof.jpg',
    })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items[0].status).toBe(ORDER_STATUS.DELIVERED)
    expect(ordersRepository.items[0].photoUrl).toBe('/uploads/proof.jpg')
  })

  it('should not deliver without photo', async () => {
    const deliverymanId = new UniqueEntityID()
    const order = makeOrder({
      status: ORDER_STATUS.PICKED_UP,
      deliverymanId,
      pickedUpAt: new Date(),
    })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: deliverymanId.toString(),
      photoUrl: null,
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(PhotoRequiredError)
  })

  it('should not allow another deliveryman to mark as delivered', async () => {
    const order = makeOrder({
      status: ORDER_STATUS.PICKED_UP,
      deliverymanId: new UniqueEntityID('owner-id'),
      pickedUpAt: new Date(),
    })

    await ordersRepository.create(order)

    const result = await sut.execute({
      orderId: order.id.toString(),
      deliverymanId: 'another-id',
      photoUrl: '/uploads/proof.jpg',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(NotAllowedError)
  })
})
