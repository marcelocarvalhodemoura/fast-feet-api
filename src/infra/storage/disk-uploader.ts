import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { Injectable } from '@nestjs/common'
import {
  UploadParams,
  Uploader,
} from '@/domain/delivery/application/storage/uploader'
import { EnvService } from '@/infra/env/env.service'

@Injectable()
export class DiskUploader implements Uploader {
  constructor(private envService: EnvService) {}

  async upload({ fileName, body }: UploadParams): Promise<{ url: string }> {
    const uploadsDir = resolve(this.envService.get('UPLOADS_DIR'))

    await mkdir(uploadsDir, { recursive: true })

    const uniqueFileName = `${randomUUID()}${extname(fileName)}`

    await writeFile(resolve(uploadsDir, uniqueFileName), body)

    return { url: `/uploads/${uniqueFileName}` }
  }
}
