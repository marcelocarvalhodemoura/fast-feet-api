import { Module } from '@nestjs/common'
import { AuthenticateUseCase } from '@/domain/delivery/application/use-cases/authenticate'
import { ChangeUserPasswordUseCase } from '@/domain/delivery/application/use-cases/change-user-password'
import { CreateDeliverymanUseCase } from '@/domain/delivery/application/use-cases/create-deliveryman'
import { CreateOrderUseCase } from '@/domain/delivery/application/use-cases/create-order'
import { CreateRecipientUseCase } from '@/domain/delivery/application/use-cases/create-recipient'
import { DeleteDeliverymanUseCase } from '@/domain/delivery/application/use-cases/delete-deliveryman'
import { DeleteOrderUseCase } from '@/domain/delivery/application/use-cases/delete-order'
import { DeleteRecipientUseCase } from '@/domain/delivery/application/use-cases/delete-recipient'
import { DeliverOrderUseCase } from '@/domain/delivery/application/use-cases/deliver-order'
import { EditDeliverymanUseCase } from '@/domain/delivery/application/use-cases/edit-deliveryman'
import { EditOrderUseCase } from '@/domain/delivery/application/use-cases/edit-order'
import { EditRecipientUseCase } from '@/domain/delivery/application/use-cases/edit-recipient'
import { FetchDeliverymanOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-deliveryman-orders'
import { FetchDeliverymenUseCase } from '@/domain/delivery/application/use-cases/fetch-deliverymen'
import { FetchNearbyOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-nearby-orders'
import { FetchOrdersUseCase } from '@/domain/delivery/application/use-cases/fetch-orders'
import { FetchRecipientsUseCase } from '@/domain/delivery/application/use-cases/fetch-recipients'
import { GetDeliverymanByIdUseCase } from '@/domain/delivery/application/use-cases/get-deliveryman-by-id'
import { GetOrderByIdUseCase } from '@/domain/delivery/application/use-cases/get-order-by-id'
import { GetRecipientByIdUseCase } from '@/domain/delivery/application/use-cases/get-recipient-by-id'
import { MarkOrderAsWaitingUseCase } from '@/domain/delivery/application/use-cases/mark-order-as-waiting'
import { PickupOrderUseCase } from '@/domain/delivery/application/use-cases/pickup-order'
import { ReturnOrderUseCase } from '@/domain/delivery/application/use-cases/return-order'
import { AuthModule } from '@/infra/auth/auth.module'
import { CryptographyModule } from '@/infra/cryptography/cryptography.module'
import { DatabaseModule } from '@/infra/database/database.module'
import { StorageModule } from '@/infra/storage/storage.module'
import { AuthenticateController } from './controllers/authenticate.controller'
import { DeliverymenController } from './controllers/deliverymen.controller'
import { MeController } from './controllers/me.controller'
import { OrdersController } from './controllers/orders.controller'
import { RecipientsController } from './controllers/recipients.controller'
import { UsersController } from './controllers/users.controller'

@Module({
  imports: [
    AuthModule,
    DatabaseModule,
    CryptographyModule,
    StorageModule,
  ],
  controllers: [
    AuthenticateController,
    DeliverymenController,
    RecipientsController,
    OrdersController,
    MeController,
    UsersController,
  ],
  providers: [
    AuthenticateUseCase,
    ChangeUserPasswordUseCase,
    CreateDeliverymanUseCase,
    FetchDeliverymenUseCase,
    GetDeliverymanByIdUseCase,
    EditDeliverymanUseCase,
    DeleteDeliverymanUseCase,
    CreateRecipientUseCase,
    FetchRecipientsUseCase,
    GetRecipientByIdUseCase,
    EditRecipientUseCase,
    DeleteRecipientUseCase,
    CreateOrderUseCase,
    FetchOrdersUseCase,
    GetOrderByIdUseCase,
    EditOrderUseCase,
    DeleteOrderUseCase,
    MarkOrderAsWaitingUseCase,
    PickupOrderUseCase,
    DeliverOrderUseCase,
    ReturnOrderUseCase,
    FetchNearbyOrdersUseCase,
    FetchDeliverymanOrdersUseCase,
  ],
})
export class HttpModule {}
