import { notFound, redirect } from 'next/navigation'
import { backend } from '../../lib/backend'
import { isStaff, type Order } from '../../lib/orders'
import { getSession } from '../../lib/session'
import { getStoreStatus } from '../../lib/store'
import { AppHeader, OrderSummary } from '../internal'
import { StaffUpdate } from './update'
import { StaffRefresh } from './refresh'
import { StoreToggle } from './store-toggle'

export default async function Staff() {
  const session = await getSession()
  if (!session) redirect('/account')
  if (!await isStaff(session.token)) notFound()
  const [queue, storeStatus] = await Promise.all([
    backend<Order[]>('/rest/v1/orders?status=in.(paid,ready)&order=paid_at.asc,number.asc', { token: session.token }),
    getStoreStatus(),
  ])
  return <>
    <AppHeader signedIn staff />
    <main className="wrap internal-page">
      <h1>Staff</h1>
      <StoreToggle orderingOpen={storeStatus.orderingOpen} closedMessage={storeStatus.closedMessage} />
      <h2 className="staff-section-heading">Pickup queue</h2>
      {queue.length ? <div className="order-grid">
        {queue.map(order => <article className="panel" key={order.id}>
          <OrderSummary order={order} />
          {order.status === 'paid' || order.status === 'ready' ? <StaffUpdate id={order.id} status={order.status} /> : null}
        </article>)}
      </div> : <div className="panel">No paid orders are waiting for pickup.</div>}
    </main>
    <StaffRefresh />
  </>
}
