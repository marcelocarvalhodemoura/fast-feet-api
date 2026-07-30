import {
  Notifier,
  NotifyParams,
} from '@/domain/notification/application/notifier/notifier'

export class FakeNotifier implements Notifier {
  public sent: NotifyParams[] = []

  async notify(params: NotifyParams): Promise<void> {
    this.sent.push(params)
  }
}
