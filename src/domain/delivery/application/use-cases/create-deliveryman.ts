import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { User, USER_ROLE, UserRole } from '../../enterprise/entities/user'
import { HashGenerator } from '../cryptography/hash-generator'
import { UsersRepository } from '../repositories/users-repository'
import { UserAlreadyExistsError } from './errors/user-already-exists-error'

export interface CreateDeliverymanUseCaseRequest {
  name: string
  cpf: string
  password: string
  role?: UserRole
}

export type CreateDeliverymanUseCaseResponse = Either<
  UserAlreadyExistsError,
  {
    deliveryman: User
  }
>

@Injectable()
export class CreateDeliverymanUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    name,
    cpf,
    password,
    role,
  }: CreateDeliverymanUseCaseRequest): Promise<CreateDeliverymanUseCaseResponse> {
    const userWithSameCpf = await this.usersRepository.findByCpf(cpf)

    if (userWithSameCpf) {
      return left(new UserAlreadyExistsError(cpf))
    }

    const hashedPassword = await this.hashGenerator.hash(password)

    const deliveryman = User.create({
      name,
      cpf,
      password: hashedPassword,
      role: role ?? USER_ROLE.DELIVERYMAN,
    })

    await this.usersRepository.create(deliveryman)

    return right({ deliveryman })
  }
}
