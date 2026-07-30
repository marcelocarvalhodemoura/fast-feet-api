import 'dotenv/config'
import { resolve } from 'node:path'
import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from '@/infra/app.module'
import { EnvService } from '@/infra/env/env.service'

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)

  const envService = app.get(EnvService)

  app.useStaticAssets(resolve(envService.get('UPLOADS_DIR')), {
    prefix: '/uploads',
  })

  const port = envService.get('PORT')

  await app.listen(port)

  new Logger('Bootstrap').log(`FastFeet API rodando em http://localhost:${port}`)
}

bootstrap()
