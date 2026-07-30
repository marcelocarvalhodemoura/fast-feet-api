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
docker compose up -d          # PostgreSQL na porta 5435
cp .env.example .env
npm run prisma:migrate        # aplica as migrations
npm run prisma:seed           # cria admin, entregador e destinatário de exemplo
npm run start:dev
```

API em `http://localhost:3333`. As fotos das entregas ficam em `./uploads` e são
servidas em `http://localhost:3333/uploads/<arquivo>`.

> O Postgres do container usa a porta **5435** para não conflitar com outras
> instâncias locais (5432/5433/5434). Ajuste `DATABASE_URL` se mudar a porta.

### Seed padrão

| Perfil     | CPF           | Senha  |
|------------|---------------|--------|
| Admin      | `00000000000` | `123456` |
| Entregador | `11111111111` | `123456` |

### Testes

```bash
npm test          # testes unitários (use cases, entidades, subscriber)
npm run test:e2e  # testes de integração HTTP (exige o Postgres no ar)
```

Os testes e2e criam um schema isolado no banco a cada execução e o removem no
final, então podem rodar com o banco de desenvolvimento em uso.

## Endpoints principais

| Método | Rota | Auth | Papel |
|--------|------|------|-------|
| `POST` | `/sessions` | Não | - |
| `POST/GET/PUT/PATCH/DELETE` | `/deliverymen` | Sim | ADMIN |
| `GET` | `/deliverymen/:id/orders` | Sim | ADMIN ou o próprio entregador |
| `POST/GET/PUT/PATCH/DELETE` | `/recipients` | Sim | ADMIN |
| `POST/GET/PUT/PATCH/DELETE` | `/orders` | Sim | ADMIN |
| `GET` | `/orders/nearby?latitude=&longitude=&distanceInKm=` | Sim | DELIVERYMAN e ADMIN |
| `GET` | `/me/orders` | Sim | DELIVERYMAN (as próprias entregas) |
| `PATCH` | `/orders/:id/waiting` | Sim | ADMIN |
| `PATCH` | `/orders/:id/pickup` | Sim | DELIVERYMAN |
| `PATCH` | `/orders/:id/deliver` (multipart `photo`) | Sim | DELIVERYMAN |
| `PATCH` | `/orders/:id/return` | Sim | ADMIN / DELIVERYMAN |
| `PATCH` | `/users/:id/password` | Sim | ADMIN |

Exemplos em [`api.http`](./api.http).

## Arquitetura

```
src/
├── core/                 # Either, Entity, AggregateRoot, DomainEvents, Haversine
├── domain/delivery/      # Entidades, use cases e contratos de repositório
├── domain/notification/  # Notificações + subscriber de mudança de status
└── infra/                # NestJS, Prisma, JWT/RBAC, storage, HTTP
test/                     # fábricas, repositórios em memória e setup dos e2e
```

O `Order` é um *aggregate root*: cada transição de status emite um
`OrderStatusChangedEvent`, capturado pelo subscriber `OnOrderStatusChanged`,
que persiste uma notificação para o destinatário e dispara o notificador
(simulado via console).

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
