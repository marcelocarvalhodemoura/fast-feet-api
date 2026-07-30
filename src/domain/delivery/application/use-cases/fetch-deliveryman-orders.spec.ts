import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { FetchDeliverymanOrdersUseCase } from './fetch-deliveryman-orders'
import { USER_ROLE } from '../../enterprise/entities/user'
import { InMemoryOrdersRepository } from '../../../../../test/repositories/in-memory-orders-repository'
import { makeOrder } from '../../../../../test/factories/make-order'

describe('Fetch Deliveryman Orders Use Case', () => {
  let ordersRepository: InMemoryOrdersRepository
  let sut: FetchDeliverymanOrdersUseCase

  beforeEach(() => {
    ordersRepository = new InMemoryOrdersRepository()
    sut = new FetchDeliverymanOrdersUseCase(ordersRepository)
  })

  it('should list only orders of the deliveryman', async () => {
    const deliverymanId = new UniqueEntityID('dm-1')

    await ordersRepository.create(
      makeOrder({ deliverymanId }),
    )
    await ordersRepository.create(
      makeOrder({ deliverymanId: new UniqueEntityID('dm-2') }),
    )

    const result = await sut.execute({
      deliverymanId: 'dm-1',
      requesterId: 'dm-1',
      requesterRole: USER_ROLE.DELIVERYMAN,
      page: 1,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.orders).toHaveLength(1)
    }
  })

  it('should not allow a deliveryman to list another deliveryman orders', async () => {
    const result = await sut.execute({
      deliverymanId: 'dm-1',
      requesterId: 'dm-2',
      requesterRole: USER_ROLE.DELIVERYMAN,
      page: 1,
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(NotAllowedError)
  })
})
