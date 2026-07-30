import { beforeEach, describe, expect, it } from 'vitest'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { FakeHasher } from 'test/cryptography/fake-hasher'
import { makeUser } from 'test/factories/make-user'
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { ChangeUserPasswordUseCase } from './change-user-password'

let usersRepository: InMemoryUsersRepository
let fakeHasher: FakeHasher
let sut: ChangeUserPasswordUseCase

describe('Change user password', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    fakeHasher = new FakeHasher()
    sut = new ChangeUserPasswordUseCase(usersRepository, fakeHasher)
  })

  it('should be able to change a user password', async () => {
    const user = makeUser()

    await usersRepository.create(user)

    const result = await sut.execute({
      userId: user.id.toString(),
      password: 'new-password',
    })

    expect(result.isRight()).toBe(true)
    expect(usersRepository.items[0].password).toBe('new-password-hashed')
  })

  it('should not be able to change the password of a user that does not exist', async () => {
    const result = await sut.execute({
      userId: 'non-existing-user',
      password: 'new-password',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(ResourceNotFoundError)
  })
})
