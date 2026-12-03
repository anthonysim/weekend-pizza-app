'use server'

import { revalidatePath } from 'next/cache'
import { backend } from '../../lib/backend'
import { validId } from '../../lib/orders'
import { getSession } from '../../lib/session'
import { normalizeClosedMessage } from '../../lib/store'

export async function advanceOrder(_: string, form: FormData): Promise<string> {
  const id = form.get('id')
  const status = form.get('status')
  if (!validId(id) || (status !== 'paid' && status !== 'ready')) return 'This order update is unavailable.'
  const session = await getSession()
  if (!session) return 'Sign in again to update this order.'
  try {
    const updated = await backend<boolean>('/rest/v1/rpc/advance_order', {
      method: 'POST', token: session.token, body: { order_id: id, current_status: status },
    })
    revalidatePath('/staff')
    return updated ? '' : 'Another staff member already updated this order.'
  } catch {
    return 'Unable to update this order. Check your session and try again.'
  }
}

export async function updateStoreStatus(_: string, form: FormData): Promise<string> {
  const rawOpen = form.get('orderingOpen')
  if (rawOpen !== 'true' && rawOpen !== 'false') return 'Invalid store status.'
  const isOpen = rawOpen === 'true'
  const note = normalizeClosedMessage(form.get('closedMessage'))
  const session = await getSession()
  if (!session) return 'Sign in again to update store status.'
  try {
    await backend('/rest/v1/rpc/set_store_status', {
      method: 'POST',
      token: session.token,
      body: { is_open: isOpen, note },
    })
    revalidatePath('/')
    revalidatePath('/dough')
    revalidatePath('/staff')
    return isOpen ? 'Ordering is now open.' : 'Ordering is paused.'
  } catch {
    return 'Unable to update store status. Check your session and try again.'
  }
}
