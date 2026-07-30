export const ORDER_STATUS = {
  PENDING: 'PENDING',
  WAITING: 'WAITING',
  PICKED_UP: 'PICKED_UP',
  DELIVERED: 'DELIVERED',
  RETURNED: 'RETURNED',
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

export const ORDER_STATUS_VALUES = Object.values(ORDER_STATUS) as OrderStatus[]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Aguardando liberação',
  WAITING: 'Disponível para retirada',
  PICKED_UP: 'Retirada para entrega',
  DELIVERED: 'Entregue',
  RETURNED: 'Devolvida',
}
