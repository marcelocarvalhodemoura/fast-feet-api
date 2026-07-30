import { Injectable } from '@nestjs/common'
import { Either, right } from '@/core/either'
import { User, USER_ROLE } from '../../enterprise/entities/user'
import { UsersRepository } from '../repositories/users-repository'

export interface FetchDeliverymenUseCaseRequest {
  page: number
  perPage?: number
}

export type FetchDeliverymenUseCaseResponse = Either<
  null,
  {
    deliverymen: User[]
  }
>

@Injectable()
export class FetchDeliverymenUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    page,
    perPage,
  }: FetchDeliverymenUseCaseRequest): Promise<FetchDeliverymenUseCaseResponse> {
    const deliverymen = await this.usersRepository.findManyByRole(
      USER_ROLE.DELIVERYMAN,
      { page, perPage },
    )

    return right({ deliverymen })
  }
}
