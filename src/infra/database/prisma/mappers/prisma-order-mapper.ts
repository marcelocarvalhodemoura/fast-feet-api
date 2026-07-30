import { Order as PrismaOrder, Prisma } from '@prisma/client'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Order } from '@/domain/delivery/enterprise/entities/order'
import { OrderStatus } from '@/domain/delivery/enterprise/entities/value-objects/order-status'

export class PrismaOrderMapper {
  static toDomain(raw: PrismaOrder): Order {
    return Order.create(
      {
        recipientId: new UniqueEntityID(raw.recipientId),
        deliverymanId: raw.deliverymanId
          ? new UniqueEntityID(raw.deliverymanId)
          : null,
        status: raw.status as OrderStatus,
        photoUrl: raw.photoUrl,
        waitingAt: raw.waitingAt,
        pickedUpAt: raw.pickedUpAt,
        deliveredAt: raw.deliveredAt,
        returnedAt: raw.returnedAt,
        createdAt: raw.createdAt,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(order: Order): Prisma.OrderUncheckedCreateInput {
    return {
      id: order.id.toString(),
      recipientId: order.recipientId.toString(),
      deliverymanId: order.deliverymanId?.toString() ?? null,
      status: order.status,
      photoUrl: order.photoUrl,
      waitingAt: order.waitingAt,
      pickedUpAt: order.pickedUpAt,
      deliveredAt: order.deliveredAt,
      returnedAt: order.returnedAt,
      createdAt: order.createdAt,
    }
  }
}
