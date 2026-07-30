import { Injectable, Logger } from '@nestjs/common'
import {
  Notifier,
  NotifyParams,
} from '@/domain/notification/application/notifier/notifier'

/**
 * Simulação de um serviço externo de notificação: apenas registra no console.
 */
@Injectable()
export class ConsoleNotifier implements Notifier {
  private logger = new Logger(ConsoleNotifier.name)

  async notify({ recipientId, title, content }: NotifyParams): Promise<void> {
    this.logger.log(`[destinatário ${recipientId}] ${title} - ${content}`)
  }
}
