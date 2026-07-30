# FastFeet API

API REST da transportadora fictícia **FastFeet**, desafio do [módulo 05 do Ignite Node.js (Rocketseat)](https://app.rocketseat.com.br/projects/ignite-node-js-2023-modulo-05?module_slug=fast-feet-api).

Stack: **NestJS**, **TypeScript**, **Prisma**, **PostgreSQL**, **JWT (RBAC)**, **Vitest** — com **DDD**, **Clean Architecture** e **Domain Events**.

## Funcionalidades

- [x] Usuários `ADMIN` e `DELIVERYMAN`
- [x] Login com CPF e senha
- [x] CRUD de entregadores (admin)
- [x] CRUD de destinatários (admin)
- [x] CRUD de encomendas (admin)
- [x] Marcar encomenda como aguardando (disponível para retirada)
- [x] Retirada da encomenda pelo entregador
- [x] Entrega com foto obrigatória (somente quem retirou)
- [x] Devolução de encomenda
- [x] Listagem de encomendas próximas (Haversine)
- [x] Alteração de senha (admin)
- [x] Listagem das entregas do próprio entregador
- [x] Notificação do destinatário a cada mudança de status (Domain Events)

## Como executar

```bash
npm install
docker compose up -d
cp .env.example .env
npx prisma migrate dev
npm run seed
npm run start:dev
```

API em `http://localhost:3333`.

### Seed padrão

| Perfil     | CPF           | Senha  |
|------------|---------------|--------|
| Admin      | `00000000000` | `123456` |
| Entregador | `11111111111` | `123456` |

### Testes

```bash
npm test
```

## Endpoints principais

| Método | Rota | Auth | Papel |
|--------|------|------|-------|
| `POST` | `/sessions` | Não | - |
| `POST/GET/PUT/PATCH/DELETE` | `/deliverymen` | Sim | ADMIN |
| `GET` | `/deliverymen/:id/orders` | Sim | ADMIN ou o próprio entregador |
| `POST/GET/PUT/PATCH/DELETE` | `/recipients` | Sim | ADMIN |
| `POST/GET/PUT/DELETE` | `/orders` | Sim | ADMIN |
| `GET` | `/orders/nearby?latitude=&longitude=` | Sim | DELIVERYMAN |
| `PATCH` | `/orders/:id/waiting` | Sim | ADMIN |
| `PATCH` | `/orders/:id/pickup` | Sim | DELIVERYMAN |
| `PATCH` | `/orders/:id/deliver` (multipart `photo`) | Sim | DELIVERYMAN |
| `PATCH` | `/orders/:id/return` | Sim | ADMIN / DELIVERYMAN |
| `PATCH` | `/users/:id/password` | Sim | ADMIN |

Exemplos em [`api.http`](./api.http).

## Arquitetura

```
src/
├── core/                 # Either, Entity, AggregateRoot, DomainEvents
├── domain/delivery/      # Entidades, use cases, contratos
├── domain/notification/  # Notificações + subscriber de status
└── infra/                # NestJS, Prisma, JWT, storage, HTTP
```

## Checklist do desafio

- [x] Tipos de usuário admin e entregador
- [x] Login com CPF e senha
- [x] CRUD entregadores (admin)
- [x] CRUD destinatários (admin)
- [x] CRUD encomendas (admin)
- [x] Alterar senha (admin)
- [x] Marcar como aguardando
- [x] Registrar retirada
- [x] Marcar como entregue com foto
- [x] Marcar como devolvida
- [x] Listar encomendas próximas
- [x] Listar entregas do entregador (somente as próprias)
- [x] Notificar destinatário a cada alteração de status
