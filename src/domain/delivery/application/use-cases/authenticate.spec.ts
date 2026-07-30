import { beforeEach, describe, expect, it } from 'vitest'
import { FakeEncrypter } from 'test/cryptography/fake-encrypter'
import { FakeHasher } from 'test/cryptography/fake-hasher'
import { makeUser } from 'test/factories/make-user'
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { AuthenticateUseCase } from './authenticate'
import { WrongCredentialsError } from './errors/wrong-credentials-error'

let usersRepository: InMemoryUsersRepository
let fakeHasher: FakeHasher
let fakeEncrypter: FakeEncrypter
let sut: AuthenticateUseCase

describe('Authenticate', () => {
  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    fakeHasher = new FakeHasher()
    fakeEncrypter = new FakeEncrypter()
    sut = new AuthenticateUseCase(usersRepository, fakeHasher, fakeEncrypter)
  })

  it('should be able to authenticate with cpf and password', async () => {
    const user = makeUser({
      cpf: '00000000000',
      password: await fakeHasher.hash('123456'),
    })

    await usersRepository.create(user)

    const result = await sut.execute({ cpf: '00000000000', password: '123456' })

    expect(result.isRight()).toBe(true)
    expect(result.value).toEqual({ accessToken: expect.any(String) })
  })

  it('should embed the user role in the access token', async () => {
    const admin = makeUser({
      cpf: '11111111111',
      password: await fakeHasher.hash('123456'),
      role: 'ADMIN',
    })

    await usersRepository.create(admin)

    const result = await sut.execute({ cpf: '11111111111', password: '123456' })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(JSON.parse(result.value.accessToken)).toEqual({
        sub: admin.id.toString(),
        role: 'ADMIN',
      })
    }
  })

  it('should not authenticate with a cpf that does not exist', async () => {
    const result = await sut.execute({ cpf: '99999999999', password: '123456' })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(WrongCredentialsError)
  })

  it('should not authenticate with a wrong password', async () => {
    const user = makeUser({
      cpf: '22222222222',
      password: await fakeHasher.hash('123456'),
    })

    await usersRepository.create(user)

    const result = await sut.execute({
      cpf: '22222222222',
      password: 'wrong-password',
    })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(WrongCredentialsError)
  })
})
