import { Module } from '@nestjs/common'
import { OnOrderStatusChanged } from '@/domain/notification/application/subscribers/on-order-status-changed'
import { SendNotificationUseCase } from '@/domain/notification/application/use-cases/send-notification'
import { DatabaseModule } from '@/infra/database/database.module'
import { NotificationModule } from '@/infra/notification/notification.module'

@Module({
  imports: [DatabaseModule, NotificationModule],
  providers: [OnOrderStatusChanged, SendNotificationUseCase],
})
export class EventsModule {}
