import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Action, Row, List, Modal, Confirm, Panel, Empty, Status } from '../../components/dashboard/Kit'
import { save, replace, reserveOffer, message, title, openOffer } from '../../services/garage'
import { formatUsd as usd } from '../../utils/auctionEngine'

const stamp = (t) =>
  new Date(t).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
export function Offers({ d }) {
  const { buyer, db, offers, car, name } = d
  const [counter, setCounter] = useState(null)
  function change(o, status, amount = o.amount) {
    if (save({ offers: replace(db.offers, { ...o, status, amount, time: Date.now() }) }))
      setCounter(null)
  }
  return (
    <>
      <List
        items={offers}
        searchBy={(o) => title(car(o.car)) + ' ' + o.status}
        filters={{ Open: openOffer, Closed: (o) => !openOffer(o) }}
        empty="No offers yet."
        render={(o) => {
          const c = car(o.car)
          const turn = buyer ? o.status === 'Countered' : o.status === 'Pending'
          return (
            <Row
              key={o.id}
              car={c}
              info={name(buyer ? o.seller : o.buyer) + ' · ' + stamp(o.time)}
              detail={
                <>
                  {usd(o.amount)}
                  <small>Asking {usd(c.price)}</small>
                </>
              }
              status={o.status}
            >
              {turn ? (
                <>
                  <Confirm
                    label="Accept"
                    tone="primary"
                    question={
                      'Accept ' +
                      usd(o.amount) +
                      ' for ' +
                      title(c) +
                      ' and reserve the car pending buyer payment? This closes competing offers.'
                    }
                    onConfirm={() => reserveOffer(c, o, d.user)}
                  />
                  {!buyer && o.amount < c.price && (
                    <Action onClick={() => setCounter(o)}>Counter</Action>
                  )}
                  <Confirm
                    label="Decline"
                    question="Close this negotiation?"
                    onConfirm={() => change(o, 'Declined')}
                  />
                </>
              ) : openOffer(o) ? (
                <Confirm
                  label="Withdraw"
                  question="Withdraw this offer?"
                  onConfirm={() => change(o, 'Withdrawn')}
                />
              ) : o.status === 'Accepted' ? (
                <Action
                  to={
                    '/' + d.user.role + '/orders?id=' + d.orders.find((order) => order.car === o.car)?.id
                  }
                >
                  Order ↗
                </Action>
              ) : null}
            </Row>
          )
        }}
      />
      {counter && (
        <Modal name="Counteroffer" close={() => setCounter(null)}>
          <form
            className="mz-stack"
            onSubmit={(e) => {
              e.preventDefault()
              change(counter, 'Countered', Number(e.currentTarget.amount.value))
            }}
          >
            <p>
              Buyer offered {usd(counter.amount)} · Asking {usd(car(counter.car).price)}
            </p>
            <label>
              New price (USD)
              <input
                name="amount"
                type="number"
                required
                min={counter.amount + 1}
                max={car(counter.car).price}
              />
            </label>
            <Action tone="primary" type="submit">
              Send counteroffer
            </Action>
          </form>
        </Modal>
      )}
    </>
  )
}
export function Threads({ d, page }) {
  const { admin, disputes, inquiries, threads, user, name } = d
  const [params, setParams] = useSearchParams()
  const items = page === 'disputes' ? disputes : page === 'inquiries' ? inquiries : threads
  const current = items.find((t) => t.id === params.get('id')) || items[0]
  if (!current) return <Empty>No conversations yet.</Empty>
  function reply(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (message(user, form.body.value, current, e.nativeEvent.submitter.value === 'resolve')) {
      form.reset()
      setParams({ id: current.id })
    }
  }
  return (
    <div className="mz-inbox">
      <Panel name={'Conversations · ' + items.length}>
        {items.map((t) => (
          <button
            key={t.id}
            className={'mz-note ' + (current.id === t.id ? 'chosen' : '')}
            onClick={() => setParams({ id: t.id })}
          >
            <small>
              {t.kind} · {t.status}
            </small>
            <strong>{t.subject}</strong>
            <small>{t.messages.at(-1).body}</small>
          </button>
        ))}
      </Panel>
      <Panel name={current.subject} tools={<Status>{current.status}</Status>}>
        <div className="mz-pad mz-stack">
          {current.kind === 'Inquiry' && current.email && (
            <small>
              #{current.id.slice(0, 8).toUpperCase()} · {current.email} · Local demo
            </small>
          )}
          {current.messages.map((m, i) => (
            <div key={i} className={'mz-bubble ' + (user.id === m.from ? 'mine' : '')}>
              <small>
                {user.id === m.from ? 'You' : current.guest === m.from ? 'Guest' : name(m.from)} ·{' '}
                {stamp(m.time)}
              </small>
              {m.body}
            </div>
          ))}
          {current.status === 'Open' && (
            <form key={current.id} onSubmit={reply} className="mz-stack">
              <textarea
                name="body"
                aria-label="Reply"
                placeholder="Write a reply…"
                required
                maxLength="900"
              />
              <div className="mz-actions">
                <Action tone="primary" type="submit" value="reply">
                  Send reply
                </Action>
                {admin && (
                  <Action type="submit" value="resolve">
                    Reply & resolve
                  </Action>
                )}
              </div>
            </form>
          )}
        </div>
      </Panel>
    </div>
  )
}
