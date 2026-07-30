import { beforeEach, describe, expect, it } from 'vitest'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { makeRecipient } from 'test/factories/make-recipient'
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository'
import { InMemoryRecipientsRepository } from 'test/repositories/in-memory-recipients-repository'
import { CreateOrderUseCase } from './create-order'

let recipientsRepository: InMemoryRecipientsRepository
let ordersRepository: InMemoryOrdersRepository
let sut: CreateOrderUseCase

describe('Create order', () => {
  beforeEach(() => {
    recipientsRepository = new InMemoryRecipientsRepository()
    ordersRepository = new InMemoryOrdersRepository(recipientsRepository)
    sut = new CreateOrderUseCase(ordersRepository, recipientsRepository)
  })

  it('should be able to create an order as pending', async () => {
    const recipient = makeRecipient()

    await recipientsRepository.create(recipient)

    const result = await sut.execute({ recipientId: recipient.id.toString() })

    expect(result.isRight()).toBe(true)
    expect(ordersRepository.items).toHaveLength(1)
    expect(ordersRepository.items[0].status).toBe('PENDING')
    expect(ordersRepository.items[0].deliverymanId).toBeNull()
  })

  it('should not be able to create an order for a recipient that does not exist', async () => {
    const result = await sut.execute({ recipientId: 'non-existing-recipient' })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    expect(ordersRepository.items).toHaveLength(0)
  })
})
