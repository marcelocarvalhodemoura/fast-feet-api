import { Injectable } from '@nestjs/common'
import { Role } from '@prisma/client'
import { PaginationParams } from '@/core/repositories/pagination-params'
import { UsersRepository } from '@/domain/delivery/application/repositories/users-repository'
import { User, UserRole } from '@/domain/delivery/enterprise/entities/user'
import { PrismaUserMapper } from '../mappers/prisma-user-mapper'
import { PrismaService } from '../prisma.service'

const DEFAULT_PER_PAGE = 20

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } })

    return user ? PrismaUserMapper.toDomain(user) : null
  }

  async findByCpf(cpf: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { cpf } })

    return user ? PrismaUserMapper.toDomain(user) : null
  }

  async findManyByRole(
    role: UserRole,
    { page, perPage = DEFAULT_PER_PAGE }: PaginationParams,
  ): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: { role: role as Role },
      orderBy: { createdAt: 'desc' },
      take: perPage,
      skip: (page - 1) * perPage,
    })

    return users.map(PrismaUserMapper.toDomain)
  }

  async create(user: User): Promise<void> {
    await this.prisma.user.create({ data: PrismaUserMapper.toPrisma(user) })
  }

  async save(user: User): Promise<void> {
    const data = PrismaUserMapper.toPrisma(user)

    await this.prisma.user.update({ where: { id: data.id }, data })
  }

  async delete(user: User): Promise<void> {
    await this.prisma.user.delete({ where: { id: user.id.toString() } })
  }
}
