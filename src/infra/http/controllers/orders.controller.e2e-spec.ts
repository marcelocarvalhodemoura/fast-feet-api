import { INestApplication } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { AppModule } from '@/infra/app.module'
import { DatabaseModule } from '@/infra/database/database.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { RecipientFactory } from 'test/factories/make-recipient'
import { UserFactory } from 'test/factories/make-user'
import { waitFor } from 'test/utils/wait-for'

// PNG 1x1 válido: o ParseFilePipe valida os magic numbers do arquivo
const PNG_FILE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64',
)

describe('Orders (E2E)', () => {
  let app: INestApplication
  let prisma: PrismaService
  let jwt: JwtService
  let userFactory: UserFactory
  let recipientFactory: RecipientFactory

  let adminToken: string
  let deliverymanToken: string
  let otherDeliverymanToken: string

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory, RecipientFactory],
    }).compile()

    app = moduleRef.createNestApplication()
    prisma = moduleRef.get(PrismaService)
    jwt = moduleRef.get(JwtService)
    userFactory = moduleRef.get(UserFactory)
    recipientFactory = moduleRef.get(RecipientFactory)

    await app.init()

    const admin = await userFactory.makePrismaUser({ role: 'ADMIN' })
    const deliveryman = await userFactory.makePrismaUser({
      role: 'DELIVERYMAN',
    })
    const otherDeliveryman = await userFactory.makePrismaUser({
      role: 'DELIVERYMAN',
    })

    adminToken = jwt.sign({ sub: admin.id.toString(), role: 'ADMIN' })
    deliverymanToken = jwt.sign({
      sub: deliveryman.id.toString(),
      role: 'DELIVERYMAN',
    })
    otherDeliverymanToken = jwt.sign({
      sub: otherDeliveryman.id.toString(),
      role: 'DELIVERYMAN',
    })
  })

  afterAll(async () => {
    await app.close()
  })

  test('a deliveryman cannot create orders', async () => {
    const recipient = await recipientFactory.makePrismaRecipient()

    const response = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${deliverymanToken}`)
      .send({ recipientId: recipient.id.toString() })

    expect(response.status).toBe(403)
  })

  test('full delivery flow: create, waiting, nearby, pickup and deliver', async () => {
    const recipient = await recipientFactory.makePrismaRecipient({
      latitude: -23.5613,
      longitude: -46.6565,
    })

    const createResponse = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ recipientId: recipient.id.toString() })

    expect(createResponse.status).toBe(201)

    const orderId = createResponse.body.order.id

    const waitingResponse = await request(app.getHttpServer())
      .patch(`/orders/${orderId}/waiting`)
      .set('Authorization', `Bearer ${adminToken}`)

    expect(waitingResponse.status).toBe(200)
    expect(waitingResponse.body.order.status).toBe('WAITING')

    const nearbyResponse = await request(app.getHttpServer())
      .get('/orders/nearby')
      .query({ latitude: -23.5629, longitude: -46.6544, distanceInKm: 5 })
      .set('Authorization', `Bearer ${deliverymanToken}`)

    expect(nearbyResponse.status).toBe(200)
    expect(nearbyResponse.body.orders).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: orderId })]),
    )

    const pickupResponse = await request(app.getHttpServer())
      .patch(`/orders/${orderId}/pickup`)
      .set('Authorization', `Bearer ${deliverymanToken}`)

    expect(pickupResponse.status).toBe(200)
    expect(pickupResponse.body.order.status).toBe('PICKED_UP')

    const deliverWithoutPhotoResponse = await request(app.getHttpServer())
      .patch(`/orders/${orderId}/deliver`)
      .set('Authorization', `Bearer ${deliverymanToken}`)

    expect(deliverWithoutPhotoResponse.status).toBe(400)

    const deliverFromOtherDeliverymanResponse = await request(
      app.getHttpServer(),
    )
      .patch(`/orders/${orderId}/deliver`)
      .set('Authorization', `Bearer ${otherDeliverymanToken}`)
      .attach('photo', PNG_FILE, {
        filename: 'photo.png',
        contentType: 'image/png',
      })

    expect(deliverFromOtherDeliverymanResponse.status).toBe(403)

    const deliverResponse = await request(app.getHttpServer())
      .patch(`/orders/${orderId}/deliver`)
      .set('Authorization', `Bearer ${deliverymanToken}`)
      .attach('photo', PNG_FILE, {
        filename: 'photo.png',
        contentType: 'image/png',
      })

    expect(deliverResponse.status).toBe(200)
    expect(deliverResponse.body.order.status).toBe('DELIVERED')
    expect(deliverResponse.body.order.photoUrl).toContain('/uploads/')

    const myOrdersResponse = await request(app.getHttpServer())
      .get('/me/orders')
      .set('Authorization', `Bearer ${deliverymanToken}`)

    expect(myOrdersResponse.status).toBe(200)
    expect(myOrdersResponse.body.orders).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: orderId })]),
    )

    await waitFor(async () => {
      const notifications = await prisma.notification.findMany({
        where: { recipientId: recipient.id.toString() },
      })

      expect(notifications.length).toBeGreaterThanOrEqual(3)
    })
  })
})
