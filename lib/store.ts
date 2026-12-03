import { backend, configured } from './backend.ts'

export type StoreStatus = {
  orderingOpen: boolean
  closedMessage: string
  updatedAt: string | null
}

type StoreStatusRow = {
  ordering_open?: unknown
  closed_message?: unknown
  updated_at?: unknown
}

export const maxClosedMessageLength = 160
export const defaultClosedMessage = 'We’re not baking this weekend. Check back soon for our next drop.'

// Quick fallback when Supabase isn't configured and ORDERING_OPEN isn't set in .env.local.
export const fallbackStoreStatus: Pick<StoreStatus, 'orderingOpen' | 'closedMessage'> = {
  orderingOpen: false,
  closedMessage: '',
}

export function normalizeClosedMessage(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, maxClosedMessageLength)
}

export function closedNotice(status: Pick<StoreStatus, 'closedMessage'>): string {
  const note = normalizeClosedMessage(status.closedMessage)
  return note || defaultClosedMessage
}

export function parseStoreStatus(row: unknown): StoreStatus {
  if (!row || typeof row !== 'object') {
    return { orderingOpen: false, closedMessage: '', updatedAt: null }
  }
  const record = row as StoreStatusRow
  return {
    orderingOpen: record.ordering_open === true,
    closedMessage: normalizeClosedMessage(record.closed_message),
    updatedAt: typeof record.updated_at === 'string' ? record.updated_at : null,
  }
}

export function resolveEnvStoreStatus(env: Record<string, string | undefined>): StoreStatus {
  const raw = env.ORDERING_OPEN?.trim().toLowerCase()
  const orderingOpen = raw === 'true' ? true : raw === 'false' ? false : fallbackStoreStatus.orderingOpen
  const closedMessage = env.ORDERING_CLOSED_MESSAGE !== undefined
    ? normalizeClosedMessage(env.ORDERING_CLOSED_MESSAGE)
    : normalizeClosedMessage(fallbackStoreStatus.closedMessage)
  return { orderingOpen, closedMessage, updatedAt: null }
}

export async function getStoreStatus(): Promise<StoreStatus> {
  if (!configured()) return resolveEnvStoreStatus(process.env)
  try {
    const [row] = await backend<StoreStatusRow[]>(
      '/rest/v1/store_status?id=eq.true&select=ordering_open,closed_message,updated_at&limit=1',
    )
    return parseStoreStatus(row)
  } catch (error) {
    console.error('Failed to load store status', error instanceof Error ? error.message : error)
    return { orderingOpen: false, closedMessage: '', updatedAt: null }
  }
}
