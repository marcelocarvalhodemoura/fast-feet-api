import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import { OrderNotAvailableError } from '@/domain/delivery/application/use-cases/errors/order-not-available-error'
import { PhotoRequiredError } from '@/domain/delivery/application/use-cases/errors/photo-required-error'
import { UserAlreadyExistsError } from '@/domain/delivery/application/use-cases/errors/user-already-exists-error'
import { WrongCredentialsError } from '@/domain/delivery/application/use-cases/errors/wrong-credentials-error'

/**
 * Traduz os erros de domínio (lado esquerdo do Either) em respostas HTTP.
 */
export function throwHttpError(error: Error): never {
  switch (error.constructor) {
    case ResourceNotFoundError:
      throw new NotFoundException(error.message)
    case NotAllowedError:
      throw new ForbiddenException(error.message)
    case WrongCredentialsError:
      throw new UnauthorizedException(error.message)
    case UserAlreadyExistsError:
      throw new ConflictException(error.message)
    case OrderNotAvailableError:
    case PhotoRequiredError:
      throw new BadRequestException(error.message)
    default:
      throw new BadRequestException(error.message)
  }
}
