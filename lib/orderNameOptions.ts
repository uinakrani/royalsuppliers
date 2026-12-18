import { parseISO, startOfDay, subMonths } from 'date-fns'
import { Order } from '@/types/order'

export interface OrderNameOptions {
  all: string[]
  recent: string[]
}

// Keep every name searchable, ordered by its most recent order date.
export function getOrderNameOptions(
  orders: Pick<Order, 'date' | 'partyName' | 'siteName'>[],
  field: 'partyName' | 'siteName',
  now: Date = new Date(),
  knownNames: string[] = []
): OrderNameOptions {
  const cutoff = startOfDay(subMonths(now, 2)).getTime()
  const lastUsed = new Map<string, number>()

  for (const order of orders) {
    const name = order[field]?.trim()
    if (!name) continue
    const time = order.date ? parseISO(order.date).getTime() : NaN
    const usedAt = Number.isFinite(time) ? time : -Infinity
    lastUsed.set(name, Math.max(lastUsed.get(name) ?? -Infinity, usedAt))
  }

  // Preserve searchable legacy names even when an order has no usable date.
  for (const rawName of knownNames) {
    const name = rawName.trim()
    if (name && !lastUsed.has(name)) lastUsed.set(name, -Infinity)
  }

  const all = Array.from(lastUsed.keys()).sort((a, b) => {
    const timeA = lastUsed.get(a) ?? -Infinity
    const timeB = lastUsed.get(b) ?? -Infinity
    return timeA === timeB ? a.localeCompare(b) : timeB - timeA
  })
  return { all, recent: all.filter(name => (lastUsed.get(name) ?? -Infinity) >= cutoff) }
}
