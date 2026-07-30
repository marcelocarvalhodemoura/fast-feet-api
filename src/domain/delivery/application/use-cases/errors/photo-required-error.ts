import { UseCaseError } from '@/core/errors/use-case-error'

export class PhotoRequiredError extends Error implements UseCaseError {
  constructor() {
    super('A photo is required to confirm the delivery')
  }
}
