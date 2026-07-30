import { PaginationParams } from '@/core/repositories/pagination-params'
import { RecipientsRepository } from '@/domain/delivery/application/repositories/recipients-repository'
import { Recipient } from '@/domain/delivery/enterprise/entities/recipient'

export class InMemoryRecipientsRepository implements RecipientsRepository {
  public items: Recipient[] = []

  async findById(id: string): Promise<Recipient | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findMany({ page, perPage = 20 }: PaginationParams): Promise<Recipient[]> {
    return this.items
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice((page - 1) * perPage, page * perPage)
  }

  async create(recipient: Recipient): Promise<void> {
    this.items.push(recipient)
  }

  async save(recipient: Recipient): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(recipient.id))

    if (index >= 0) {
      this.items[index] = recipient
    }
  }

  async delete(recipient: Recipient): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(recipient.id))
  }
}
