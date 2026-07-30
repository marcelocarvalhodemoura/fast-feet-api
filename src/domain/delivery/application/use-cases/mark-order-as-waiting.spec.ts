import { beforeEach, describe, expect, it } from 'vitest'
import { makeOrder } from 'test/factories/make-order'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { OrderNotAvailableError } from './errors/order-not-available-error'
import { MarkOrderAsWaitingUseCase } from './mark-order-as-waiting'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let sut: MarkOrderAsWaitingUseCase

describe('Mark order as waiting', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new MarkOrderAsWaitingUseCase(ordersRepository)
  })

  it('should be able to make a pending order available for pickup', async () => {
    const order = makeOrder()

    await ordersRepository.create(order)

    const result = await sut.execute({ orderId: order.id.toString() })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items[0].status).toBe('WAITING')
    expect(ordersRepository.items[0].waitingAt).toBeInstanceOf(Date)
  })

  it('should not be able to make an already delivered order available for pickup', async () => {
    const order = makeOrder({ status: 'DELIVERED' })

    await ordersRepository.create(order)

    const result = await sut.execute({ orderId: order.id.toString() })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(OrderNotAvailableError)
  })
})
