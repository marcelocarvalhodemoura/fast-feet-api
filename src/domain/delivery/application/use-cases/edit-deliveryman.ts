import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { User } from '../../enterprise/entities/user'
import { HashGenerator } from '../cryptography/hash-generator'
import { UsersRepository } from '../repositories/users-repository'
import { UserAlreadyExistsError } from './errors/user-already-exists-error'

export interface EditDeliverymanUseCaseRequest {
  deliverymanId: string
  name?: string
  cpf?: string
  password?: string
}

export type EditDeliverymanUseCaseResponse = Either<
  ResourceNotFoundError | UserAlreadyExistsError,
  {
    deliveryman: User
  }
>

@Injectable()
export class EditDeliverymanUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    deliverymanId,
    name,
    cpf,
    password,
  }: EditDeliverymanUseCaseRequest): Promise<EditDeliverymanUseCaseResponse> {
    const deliveryman = await this.usersRepository.findById(deliverymanId)

    if (!deliveryman) {
      return left(new ResourceNotFoundError('Deliveryman not found'))
    }

    if (cpf && cpf !== deliveryman.cpf) {
      const userWithSameCpf = await this.usersRepository.findByCpf(cpf)

      if (userWithSameCpf) {
        return left(new UserAlreadyExistsError(cpf))
      }

      deliveryman.cpf = cpf
    }

    if (name) {
      deliveryman.name = name
    }

    if (password) {
      deliveryman.password = await this.hashGenerator.hash(password)
    }

    await this.usersRepository.save(deliveryman)

    return right({ deliveryman })
  }
}
