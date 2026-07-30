import 'dotenv/config'
import { execSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { afterAll, beforeAll } from 'vitest'

const schemaId = `test_${randomUUID().replace(/-/g, '')}`

function generateUniqueDatabaseURL(schema: string) {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set')
  }

  const url = new URL(process.env.DATABASE_URL)
  url.searchParams.set('schema', schema)

  return url.toString()
}

export let prisma: PrismaClient

beforeAll(async () => {
  const databaseURL = generateUniqueDatabaseURL(schemaId)

  process.env.DATABASE_URL = databaseURL

  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env, DATABASE_URL: databaseURL },
    stdio: 'ignore',
  })

  prisma = new PrismaClient({ datasourceUrl: databaseURL })

  await prisma.$connect()
})

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaId}" CASCADE`)
  await prisma.$disconnect()
})
