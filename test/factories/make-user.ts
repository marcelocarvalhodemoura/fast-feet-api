import { Injectable } from '@nestjs/common'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import {
  User,
  USER_ROLE,
  UserProps,
} from '@/domain/delivery/enterprise/entities/user'
import { PrismaUserMapper } from '@/infra/database/prisma/mappers/prisma-user-mapper'
import { PrismaService } from '@/infra/database/prisma/prisma.service'

let userSequence = 0

export function makeCpf() {
  userSequence += 1

  return userSequence.toString().padStart(11, '9')
}

export function makeUser(
  override: Partial<UserProps> = {},
  id?: UniqueEntityID,
) {
  const cpf = override.cpf ?? makeCpf()

  return User.create(
    {
      name: `User ${cpf}`,
      cpf,
      password: '123456-hashed',
      role: USER_ROLE.DELIVERYMAN,
      ...override,
    },
    id,
  )
}

export function makeAdmin(
  override: Partial<UserProps> = {},
  id?: UniqueEntityID,
) {
  return makeUser({ role: USER_ROLE.ADMIN, ...override }, id)
}

@Injectable()
export class UserFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaUser(data: Partial<UserProps> = {}): Promise<User> {
    const user = makeUser(data)

    await this.prisma.user.create({ data: PrismaUserMapper.toPrisma(user) })

    return user
  }
}
