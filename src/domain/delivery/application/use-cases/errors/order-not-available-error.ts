import { UseCaseError } from '@/core/errors/use-case-error'

export class OrderNotAvailableError extends Error implements UseCaseError {
  constructor(message = 'Order is not available for this operation') {
    super(message)
  }
}
