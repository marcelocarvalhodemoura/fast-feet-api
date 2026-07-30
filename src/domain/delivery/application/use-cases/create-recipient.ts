import { Injectable } from '@nestjs/common'
import { Either, right } from '@/core/either'
import { Recipient } from '../../enterprise/entities/recipient'
import { RecipientsRepository } from '../repositories/recipients-repository'

export interface CreateRecipientUseCaseRequest {
  name: string
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  zipCode: string
  latitude: number
  longitude: number
}

export type CreateRecipientUseCaseResponse = Either<
  null,
  {
    recipient: Recipient
  }
>

@Injectable()
export class CreateRecipientUseCase {
  constructor(private recipientsRepository: RecipientsRepository) {}

  async execute(
    data: CreateRecipientUseCaseRequest,
  ): Promise<CreateRecipientUseCaseResponse> {
    const recipient = Recipient.create(data)

    await this.recipientsRepository.create(recipient)

    return right({ recipient })
  }
}
