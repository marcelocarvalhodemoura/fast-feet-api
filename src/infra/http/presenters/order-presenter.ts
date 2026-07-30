import { Order } from '@/domain/delivery/enterprise/entities/order'
import { ORDER_STATUS_LABELS } from '@/domain/delivery/enterprise/entities/value-objects/order-status'

export class OrderPresenter {
  static toHTTP(order: Order) {
    return {
      id: order.id.toString(),
      recipientId: order.recipientId.toString(),
      deliverymanId: order.deliverymanId?.toString() ?? null,
      status: order.status,
      statusLabel: ORDER_STATUS_LABELS[order.status],
      photoUrl: order.photoUrl,
      waitingAt: order.waitingAt,
      pickedUpAt: order.pickedUpAt,
      deliveredAt: order.deliveredAt,
      returnedAt: order.returnedAt,
      createdAt: order.createdAt,
    }
  }
}
