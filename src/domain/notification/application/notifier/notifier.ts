export interface NotifyParams {
  recipientId: string
  title: string
  content: string
}

/**
 * Contrato do serviço externo de notificação (e-mail, SMS, push...).
 * Na infra é implementado por um notificador de console (simulação).
 */
export abstract class Notifier {
  abstract notify(params: NotifyParams): Promise<void>
}
