import { beforeEach, describe, expect, it } from 'vitest'
import { FakeHasher } from 'test/cryptography/fake-hasher'
import { makeUser } from 'test/factories/make-user'
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { CreateDeliverymanUseCase } from './create-deliveryman'
import { UserAlreadyExistsError } from './errors/user-already-exists-error'

let usersRepository: InMemoryUsersRepository
let fakeHasher: FakeHasher
let sut: CreateDeliverymanUseCase

describe('Create deliveryman', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    fakeHasher = new FakeHasher()
    sut = new CreateDeliverymanUseCase(usersRepository, fakeHasher)
  })

  it('should be able to create a deliveryman with a hashed password', async () => {
    const result = await sut.execute({
      name: 'John Doe',
      cpf: '12345678900',
      password: '123456',
    })

    expect(result.isRight()).toBe(true)
    expect(usersRepository.items).toHaveLength(1)
    expect(usersRepository.items[0].role).toBe('DELIVERYMAN')
    expect(usersRepository.items[0].password).toBe('123456-hashed')
  })

  it('should not be able to create two deliverymen with the same cpf', async () => {
    await usersRepository.create(makeUser({ cpf: '12345678900' }))

    const result = await sut.execute({
      name: 'John Doe',
      cpf: '12345678900',
      password: '123456',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(UserAlreadyExistsError)
  })
})
