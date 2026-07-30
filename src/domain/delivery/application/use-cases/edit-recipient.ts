import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { Recipient } from '../../enterprise/entities/recipient'
import { RecipientsRepository } from '../repositories/recipients-repository'

export interface EditRecipientUseCaseRequest {
  recipientId: string
  name?: string
  street?: string
  number?: string
  neighborhood?: string
  city?: string
  state?: string
  zipCode?: string
  latitude?: number
  longitude?: number
}

export type EditRecipientUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    recipient: Recipient
  }
>

@Injectable()
export class EditRecipientUseCase {
  constructor(private recipientsRepository: RecipientsRepository) {}

  async execute({
    recipientId,
    ...data
  }: EditRecipientUseCaseRequest): Promise<EditRecipientUseCaseResponse> {
    const recipient = await this.recipientsRepository.findById(recipientId)

    if (!recipient) {
      return left(new ResourceNotFoundError('Recipient not found'))
    }

    if (data.name !== undefined) recipient.name = data.name
    if (data.street !== undefined) recipient.street = data.street
    if (data.number !== undefined) recipient.number = data.number
    if (data.neighborhood !== undefined)
      recipient.neighborhood = data.neighborhood
    if (data.city !== undefined) recipient.city = data.city
    if (data.state !== undefined) recipient.state = data.state
    if (data.zipCode !== undefined) recipient.zipCode = data.zipCode
    if (data.latitude !== undefined) recipient.latitude = data.latitude
    if (data.longitude !== undefined) recipient.longitude = data.longitude

    await this.recipientsRepository.save(recipient)

    return right({ recipient })
  }
}
