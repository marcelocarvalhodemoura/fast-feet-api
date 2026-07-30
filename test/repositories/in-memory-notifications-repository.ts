import { PaginationParams } from '@/core/repositories/pagination-params'
import { NotificationsRepository } from '@/domain/notification/application/repositories/notifications-repository'
import { Notification } from '@/domain/notification/enterprise/entities/notification'

export class InMemoryNotificationsRepository
  implements NotificationsRepository
{
  public items: Notification[] = []

  async findById(id: string): Promise<Notification | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findManyByRecipientId(
    recipientId: string,
    { page, perPage = 20 }: PaginationParams,
  ): Promise<Notification[]> {
    return this.items
      .filter((item) => item.recipientId.toString() === recipientId)
      .slice((page - 1) * perPage, page * perPage)
  }

  async create(notification: Notification): Promise<void> {
    this.items.push(notification)
  }

  async save(notification: Notification): Promise<void> {
    const index = this.items.findIndex((item) =>
      item.id.equals(notification.id),
    )

    if (index >= 0) {
      this.items[index] = notification
    }
  }
}
