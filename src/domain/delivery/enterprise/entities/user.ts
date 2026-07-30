import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export const USER_ROLE = {
  ADMIN: 'ADMIN',
  DELIVERYMAN: 'DELIVERYMAN',
} as const

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

export interface UserProps {
  name: string
  cpf: string
  password: string
  role: UserRole
  createdAt: Date
}

export class User extends Entity<UserProps> {
  get name() {
    return this.props.name
  }

  set name(name: string) {
    this.props.name = name
  }

  get cpf() {
    return this.props.cpf
  }

  set cpf(cpf: string) {
    this.props.cpf = cpf
  }

  get password() {
    return this.props.password
  }

  set password(password: string) {
    this.props.password = password
  }

  get role() {
    return this.props.role
  }

  set role(role: UserRole) {
    this.props.role = role
  }

  get createdAt() {
    return this.props.createdAt
  }

  get isAdmin() {
    return this.props.role === USER_ROLE.ADMIN
  }

  get isDeliveryman() {
    return this.props.role === USER_ROLE.DELIVERYMAN
  }

  static create(
    props: Optional<UserProps, 'createdAt' | 'role'>,
    id?: UniqueEntityID,
  ) {
    return new User(
      {
        ...props,
        role: props.role ?? USER_ROLE.DELIVERYMAN,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }
}
