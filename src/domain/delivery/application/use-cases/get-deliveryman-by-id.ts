import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { User } from '../../enterprise/entities/user'
import { UsersRepository } from '../repositories/users-repository'

export interface GetDeliverymanByIdUseCaseRequest {
  deliverymanId: string
}

export type GetDeliverymanByIdUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    deliveryman: User
  }
>

@Injectable()
export class GetDeliverymanByIdUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    deliverymanId,
  }: GetDeliverymanByIdUseCaseRequest): Promise<GetDeliverymanByIdUseCaseResponse> {
    const deliveryman = await this.usersRepository.findById(deliverymanId)

    if (!deliveryman) {
      return left(new ResourceNotFoundError('Deliveryman not found'))
    }

    return right({ deliveryman })
  }
}
