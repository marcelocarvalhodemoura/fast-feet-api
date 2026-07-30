import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { hash } from 'bcryptjs'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { AppModule } from '@/infra/app.module'
import { DatabaseModule } from '@/infra/database/database.module'
import { UserFactory } from 'test/factories/make-user'

describe('Authenticate (E2E)', () => {
  let app: INestApplication
  let userFactory: UserFactory

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory],
    }).compile()

    app = moduleRef.createNestApplication()
    userFactory = moduleRef.get(UserFactory)

    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  test('[POST] /sessions', async () => {
    const user = await userFactory.makePrismaUser({
      cpf: '10000000001',
      password: await hash('123456', 8),
      role: 'ADMIN',
    })

    const response = await request(app.getHttpServer()).post('/sessions').send({
      cpf: user.cpf,
      password: '123456',
    })

    expect(response.status).toBe(201)
    expect(response.body).toEqual({ access_token: expect.any(String) })
  })

  test('[POST] /sessions with wrong password', async () => {
    const user = await userFactory.makePrismaUser({
      cpf: '10000000002',
      password: await hash('123456', 8),
    })

    const response = await request(app.getHttpServer()).post('/sessions').send({
      cpf: user.cpf,
      password: 'wrong-password',
    })

    expect(response.status).toBe(401)
  })
})
