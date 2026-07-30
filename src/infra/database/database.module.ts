import { Module } from '@nestjs/common'
import { OrdersRepository } from '@/domain/delivery/application/repositories/orders-repository'
import { RecipientsRepository } from '@/domain/delivery/application/repositories/recipients-repository'
import { UsersRepository } from '@/domain/delivery/application/repositories/users-repository'
import { NotificationsRepository } from '@/domain/notification/application/repositories/notifications-repository'
import { PrismaService } from './prisma/prisma.service'
import { PrismaNotificationsRepository } from './prisma/repositories/prisma-notifications-repository'
import { PrismaOrdersRepository } from './prisma/repositories/prisma-orders-repository'
import { PrismaRecipientsRepository } from './prisma/repositories/prisma-recipients-repository'
import { PrismaUsersRepository } from './prisma/repositories/prisma-users-repository'

@Module({
  providers: [
    PrismaService,
    { provide: UsersRepository, useClass: PrismaUsersRepository },
    { provide: RecipientsRepository, useClass: PrismaRecipientsRepository },
    { provide: OrdersRepository, useClass: PrismaOrdersRepository },
    {
      provide: NotificationsRepository,
      useClass: PrismaNotificationsRepository,
    },
  ],
  exports: [
    PrismaService,
    UsersRepository,
    RecipientsRepository,
    OrdersRepository,
    NotificationsRepository,
  ],
})
export class DatabaseModule {}
