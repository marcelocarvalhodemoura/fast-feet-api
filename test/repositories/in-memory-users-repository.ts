import { PaginationParams } from '@/core/repositories/pagination-params'
import { UsersRepository } from '@/domain/delivery/application/repositories/users-repository'
import { User, UserRole } from '@/domain/delivery/enterprise/entities/user'

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findById(id: string): Promise<User | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return this.items.find((item) => item.cpf === cpf) ?? null
  }

  async findManyByRole(
    role: UserRole,
    { page, perPage = 20 }: PaginationParams,
  ): Promise<User[]> {
    return this.items
      .filter((item) => item.role === role)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice((page - 1) * perPage, page * perPage)
  }

  async create(user: User): Promise<void> {
    this.items.push(user)
  }

  async save(user: User): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(user.id))

    if (index >= 0) {
      this.items[index] = user
    }
  }

  async delete(user: User): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(user.id))
  }
}
