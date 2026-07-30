import { Module } from '@nestjs/common'
import { Uploader } from '@/domain/delivery/application/storage/uploader'
import { EnvModule } from '@/infra/env/env.module'
import { DiskUploader } from './disk-uploader'

@Module({
  imports: [EnvModule],
  providers: [{ provide: Uploader, useClass: DiskUploader }],
  exports: [Uploader],
})
export class StorageModule {}
