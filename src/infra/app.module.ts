import { Module } from '@nestjs/common'
import { AuthModule } from '@/infra/auth/auth.module'
import { DatabaseModule } from '@/infra/database/database.module'
import { EnvModule } from '@/infra/env/env.module'
import { EventsModule } from '@/infra/events/events.module'
import { HttpModule } from '@/infra/http/http.module'
import { NotificationModule } from '@/infra/notification/notification.module'
import { StorageModule } from '@/infra/storage/storage.module'

@Module({
  imports: [
    EnvModule,
    AuthModule,
    DatabaseModule,
    StorageModule,
    NotificationModule,
    EventsModule,
    HttpModule,
  ],
})
export class AppModule {}
