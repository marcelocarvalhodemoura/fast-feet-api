import { Injectable } from '@nestjs/common'
import { Order as PrismaOrder, OrderStatus as PrismaOrderStatus } from '@prisma/client'
import { DomainEvents } from '@/core/events/domain-events'
import {
  FindManyNearbyParams,
  FindManyOrdersFilters,
  OrdersRepository,
} from '@/domain/delivery/application/repositories/orders-repository'
import { Order } from '@/domain/delivery/enterprise/entities/order'
import { ORDER_STATUS } from '@/domain/delivery/enterprise/entities/value-objects/order-status'
import { PrismaOrderMapper } from '../mappers/prisma-order-mapper'
import { PrismaService } from '../prisma.service'

const DEFAULT_PER_PAGE = 20

interface RawNearbyOrder {
  id: string
  recipient_id: string
  deliveryman_id: string | null
  status: PrismaOrderStatus
  photo_url: string | null
  waiting_at: Date | null
  picked_up_at: Date | null
  delivered_at: Date | null
  returned_at: Date | null
  created_at: Date
}

function toPrismaOrder(raw: RawNearbyOrder): PrismaOrder {
  return {
    id: raw.id,
    recipientId: raw.recipient_id,
    deliverymanId: raw.deliveryman_id,
    status: raw.status,
    photoUrl: raw.photo_url,
    waitingAt: raw.waiting_at,
    pickedUpAt: raw.picked_up_at,
    deliveredAt: raw.delivered_at,
    returnedAt: raw.returned_at,
    createdAt: raw.created_at,
  }
}

@Injectable()
export class PrismaOrdersRepository implements OrdersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Order | null> {
    const order = await this.prisma.order.findUnique({ where: { id } })

    return order ? PrismaOrderMapper.toDomain(order) : null
  }

  async findMany({
    page,
    perPage = DEFAULT_PER_PAGE,
    status,
  }: FindManyOrdersFilters): Promise<Order[]> {
    const orders = await this.prisma.order.findMany({
      where: status ? { status: status as PrismaOrderStatus } : undefined,
      orderBy: { createdAt: 'desc' },
      take: perPage,
      skip: (page - 1) * perPage,
    })

    return orders.map(PrismaOrderMapper.toDomain)
  }

  async findManyByDeliverymanId(
    deliverymanId: string,
    { page, perPage = DEFAULT_PER_PAGE, status }: FindManyOrdersFilters,
  ): Promise<Order[]> {
    const orders = await this.prisma.order.findMany({
      where: {
        deliverymanId,
        ...(status ? { status: status as PrismaOrderStatus } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: perPage,
      skip: (page - 1) * perPage,
    })

    return orders.map(PrismaOrderMapper.toDomain)
  }

  async findManyNearby({
    latitude,
    longitude,
    distanceInKm,
  }: FindManyNearbyParams): Promise<Order[]> {
    const rows = await this.prisma.$queryRaw<RawNearbyOrder[]>`
      SELECT
        o.id,
        o.recipient_id,
        o.deliveryman_id,
        o.status,
        o.photo_url,
        o.waiting_at,
        o.picked_up_at,
        o.delivered_at,
        o.returned_at,
        o.created_at
      FROM orders o
      JOIN recipients r ON r.id = o.recipient_id
      WHERE o.status = ${ORDER_STATUS.WAITING}::"OrderStatus"
        AND (
          6371 * acos(
            LEAST(1, GREATEST(-1,
              cos(radians(${latitude})) * cos(radians(r.latitude)) *
              cos(radians(r.longitude) - radians(${longitude})) +
              sin(radians(${latitude})) * sin(radians(r.latitude))
            ))
          )
        ) <= ${distanceInKm}
      ORDER BY o.created_at DESC
    `

    return rows.map((row) => PrismaOrderMapper.toDomain(toPrismaOrder(row)))
  }

  async create(order: Order): Promise<void> {
    await this.prisma.order.create({ data: PrismaOrderMapper.toPrisma(order) })

    DomainEvents.dispatchEventsForAggregate(order.id)
  }

  async save(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order)

    await this.prisma.order.update({ where: { id: data.id }, data })

    DomainEvents.dispatchEventsForAggregate(order.id)
  }

  async delete(order: Order): Promise<void> {
    await this.prisma.order.delete({ where: { id: order.id.toString() } })
  }
}
