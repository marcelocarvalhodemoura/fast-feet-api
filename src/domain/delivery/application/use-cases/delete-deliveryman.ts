import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { UsersRepository } from '../repositories/users-repository'

export interface DeleteDeliverymanUseCaseRequest {
  deliverymanId: string
}

export type DeleteDeliverymanUseCaseResponse = Either<
  ResourceNotFoundError,
  null
>

@Injectable()
export class DeleteDeliverymanUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    deliverymanId,
  }: DeleteDeliverymanUseCaseRequest): Promise<DeleteDeliverymanUseCaseResponse> {
    const deliveryman = await this.usersRepository.findById(deliverymanId)

    if (!deliveryman) {
      return left(new ResourceNotFoundError('Deliveryman not found'))
    }

    await this.usersRepository.delete(deliveryman)

    return right(null)
  }
}
