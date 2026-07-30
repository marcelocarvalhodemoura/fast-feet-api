import 'dotenv/config'
import { hash } from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const ADMIN_CPF = '00000000000'
const ADMIN_PASSWORD = '123456'

async function seed() {
  const hashedPassword = await hash(ADMIN_PASSWORD, 8)

  const admin = await prisma.user.upsert({
    where: { cpf: ADMIN_CPF },
    update: { password: hashedPassword, role: 'ADMIN' },
    create: {
      name: 'Admin FastFeet',
      cpf: ADMIN_CPF,
      password: hashedPassword,
      role: 'ADMIN',
    },
  })

  const deliveryman = await prisma.user.upsert({
    where: { cpf: '11111111111' },
    update: { password: hashedPassword, role: 'DELIVERYMAN' },
    create: {
      name: 'João Entregador',
      cpf: '11111111111',
      password: hashedPassword,
      role: 'DELIVERYMAN',
    },
  })

  const recipient = await prisma.recipient.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Maria Destinatária',
      street: 'Avenida Paulista',
      number: '1000',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
      latitude: -23.5613,
      longitude: -46.6565,
    },
  })

  console.log('Seed concluído com sucesso.')
  console.log(`Admin        -> CPF: ${admin.cpf} | senha: ${ADMIN_PASSWORD}`)
  console.log(
    `Entregador   -> CPF: ${deliveryman.cpf} | senha: ${ADMIN_PASSWORD}`,
  )
  console.log(`Destinatário -> ${recipient.name} (${recipient.id})`)
}

seed()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
