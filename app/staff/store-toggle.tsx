'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { maxClosedMessageLength } from '../../lib/store'
import { updateStoreStatus } from './actions'

export function StoreToggle({ orderingOpen, closedMessage }: {
  orderingOpen: boolean
  closedMessage: string
}) {
  const [message, action, pending] = useActionState(updateStoreStatus, '')
  const [note, setNote] = useState(closedMessage)
  const lastSavedNote = useRef(closedMessage)

  useEffect(() => {
    if (closedMessage !== lastSavedNote.current) {
      lastSavedNote.current = closedMessage
      setNote(closedMessage)
    }
  }, [closedMessage])

  return <section className="panel staff-status-panel" aria-labelledby="store-status-heading">
    <div className="staff-status-row">
      <div>
        <h2 id="store-status-heading">Weekend ordering</h2>
        <p className="staff-status-badge" data-open={orderingOpen ? 'true' : 'false'}>
          {orderingOpen ? 'Open for orders' : 'Closed'}
        </p>
      </div>
      <form action={action}>
        <input type="hidden" name="orderingOpen" value={orderingOpen ? 'false' : 'true'} />
        <input type="hidden" name="closedMessage" value={note} />
        <button className={`button ${orderingOpen ? 'outlined' : 'primary'}`} disabled={pending}>
          {pending ? 'Saving…' : orderingOpen ? 'Pause ordering' : 'Open ordering'}
        </button>
      </form>
    </div>

    <form action={action} className="staff-note-form">
      <input type="hidden" name="orderingOpen" value={orderingOpen ? 'true' : 'false'} />
      <label htmlFor="closed-message-input">Closed notice (shown on the menu when paused)</label>
      <div className="staff-note-row">
        <input
          id="closed-message-input"
          name="closedMessage"
          type="text"
          maxLength={maxClosedMessageLength}
          value={note}
          onChange={event => setNote(event.target.value)}
          placeholder="e.g. Back next Saturday!"
          disabled={pending}
        />
        <button className="button outlined" disabled={pending}>
          {pending ? 'Saving…' : 'Save note'}
        </button>
      </div>
    </form>

    {message ? <p role="status" className="message">{message}</p> : null}
  </section>
}
