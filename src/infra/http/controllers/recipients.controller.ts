import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { z } from 'zod'
import { CreateRecipientUseCase } from '@/domain/delivery/application/use-cases/create-recipient'
import { DeleteRecipientUseCase } from '@/domain/delivery/application/use-cases/delete-recipient'
import { EditRecipientUseCase } from '@/domain/delivery/application/use-cases/edit-recipient'
import { FetchRecipientsUseCase } from '@/domain/delivery/application/use-cases/fetch-recipients'
import { GetRecipientByIdUseCase } from '@/domain/delivery/application/use-cases/get-recipient-by-id'
import { JwtAuthGuard } from '@/infra/auth/jwt-auth.guard'
import { Roles } from '@/infra/auth/roles.decorator'
import { RolesGuard } from '@/infra/auth/roles.guard'
import { throwHttpError } from '../errors/throw-http-error'
import { ZodValidationPipe } from '../pipes/zod-validation.pipe'
import { RecipientPresenter } from '../presenters/recipient-presenter'

const createRecipientBodySchema = z.object({
  name: z.string().min(3),
  street: z.string().min(1),
  number: z.string().min(1),
  neighborhood: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(2).max(2),
  zipCode: z.string().min(8),
  latitude: z.coerce.number().refine((value) => Math.abs(value) <= 90),
  longitude: z.coerce.number().refine((value) => Math.abs(value) <= 180),
})

const editRecipientBodySchema = createRecipientBodySchema.partial()

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).optional(),
})

type CreateRecipientBody = z.infer<typeof createRecipientBodySchema>
type EditRecipientBody = z.infer<typeof editRecipientBodySchema>
type PaginationQuery = z.infer<typeof paginationQuerySchema>

@Controller('/recipients')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class RecipientsController {
  constructor(
    private createRecipient: CreateRecipientUseCase,
    private fetchRecipients: FetchRecipientsUseCase,
    private getRecipientById: GetRecipientByIdUseCase,
    private editRecipient: EditRecipientUseCase,
    private deleteRecipient: DeleteRecipientUseCase,
  ) {}

  @Post()
  @HttpCode(201)
  async create(
    @Body(new ZodValidationPipe(createRecipientBodySchema))
    body: CreateRecipientBody,
  ) {
    const result = await this.createRecipient.execute(body)

    if (result.isLeft()) {
      throw new BadRequestException('Unable to create recipient')
    }

    return { recipient: RecipientPresenter.toHTTP(result.value.recipient) }
  }

  @Get()
  async list(
    @Query(new ZodValidationPipe(paginationQuerySchema)) query: PaginationQuery,
  ) {
    const result = await this.fetchRecipients.execute(query)

    if (result.isLeft()) {
      throw new BadRequestException('Unable to list recipients')
    }

    return {
      recipients: result.value.recipients.map(RecipientPresenter.toHTTP),
    }
  }

  @Get('/:id')
  async show(@Param('id') recipientId: string) {
    const result = await this.getRecipientById.execute({ recipientId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { recipient: RecipientPresenter.toHTTP(result.value.recipient) }
  }

  @Put('/:id')
  async update(
    @Param('id') recipientId: string,
    @Body(new ZodValidationPipe(editRecipientBodySchema))
    body: EditRecipientBody,
  ) {
    return this.edit(recipientId, body)
  }

  @Patch('/:id')
  async partialUpdate(
    @Param('id') recipientId: string,
    @Body(new ZodValidationPipe(editRecipientBodySchema))
    body: EditRecipientBody,
  ) {
    return this.edit(recipientId, body)
  }

  @Delete('/:id')
  @HttpCode(204)
  async destroy(@Param('id') recipientId: string) {
    const result = await this.deleteRecipient.execute({ recipientId })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }
  }

  private async edit(recipientId: string, body: EditRecipientBody) {
    const result = await this.editRecipient.execute({ recipientId, ...body })

    if (result.isLeft()) {
      throwHttpError(result.value)
    }

    return { recipient: RecipientPresenter.toHTTP(result.value.recipient) }
  }
}
