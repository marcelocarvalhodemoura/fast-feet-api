import { Module } from '@nestjs/common'
import { Notifier } from '@/domain/notification/application/notifier/notifier'
import { ConsoleNotifier } from './console-notifier'

@Module({
  providers: [{ provide: Notifier, useClass: ConsoleNotifier }],
  exports: [Notifier],
})
export class NotificationModule {}
