import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router'
import { ArrowLeft, Printer, CheckCircle2, Clock3, Truck, MapPin } from 'lucide-react'
import { Action, Row, List, Modal, Confirm, Panel, Empty, Status } from '../../components/dashboard/Kit'
import { updateOrder, message, title } from '../../services/garage'
import { formatUsd as usd } from '../../utils/auctionEngine'
import { orderUrl, balance, total, payable, localDate, due } from '../../utils/orderFlow'

const stamp = (time) =>
  new Date(time).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
export default function Orders({ d }) {
  const [params] = useSearchParams()
  const { orders, car, user } = d
  const id = params.get('id')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])
  const o = orders.find((row) => row.id === id)
  if (id)
    return o ? (
      <Order key={id} d={d} o={o} c={car(o.car)} />
    ) : (
      <Empty>
        Order unavailable.<Action to={'/' + user.role + '/orders'}>Back to list</Action>
      </Empty>
    )
  return (
    <List
      items={orders}
      searchBy={(o) =>
        o.id + ' ' + title(car(o.car)) + ' ' + o.status + ' ' + d.name(o.buyer) + ' ' + d.name(o.seller)
      }
      filters={{
        'Payment due': payable,
        'Quote requested': (o) => o.status === 'Quote requested',
        Delivered: (o) => o.status === 'Delivered',
        Ongoing: (o) => o.status !== 'Delivered',
      }}
      empty="Your first demo order will appear here."
      render={(o) => (
        <Row
          key={o.id}
          car={car(o.car)}
          info={o.id + ' · ' + stamp(o.time)}
          detail={
            <>
              {usd(total(o))}
              <small>{payable(o) ? usd(due(o)) + ' due' : o.payments ? 'Paid' : 'Earlier order'}</small>
            </>
          }
          status={o.status}
        >
          <Action to={orderUrl(user.role, o.id)}>View order</Action>
        </Row>
      )}
    />
  )
}

function Order({ d, o, c }) {
  const { buyer, admin, user, disputes, name } = d
  const [modal, setModal] = useState('')
  const [error, setError] = useState('')
  const seller = user.role === 'seller'
  const ticket = disputes.find((t) => t.order === o.id)
  const frozen = ticket?.status === 'Open'
  const address = o.destination
  const stage = o.status
  const paid = o.paid
  const list = '/' + user.role + '/orders'
  function change(action, payload) {
    if (updateOrder(o, user, action, payload)) {
      setModal('')
      setError('')
    } else setError('Could not update the order. Check the details and current status.')
  }
  function submit(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    if (modal === 'Request delivery') {
      if (![values.name, values.area, values.city].every((v) => v.trim().length >= 2))
        return setError('Use at least two characters per field.')
      change('request', values)
    } else if (modal === 'Send quote') change('quote', { fee: Number(values.fee) })
    else if (!values.body.trim()) setError('Describe the issue first.')
    else if (
      message(user, values.body, {
        kind: 'Dispute',
        subject: 'Order issue · ' + o.id,
        order: o.id,
        buyer: o.buyer,
        seller: o.seller,
      })
    ) {
      setModal('')
      setError('')
    }
  }
  return (
    <div className="mc-order mz-stack">
      <div className="mz-line mc-controls">
        <Link className="mc-back" to={list}>
          <ArrowLeft size={16} /> All orders
        </Link>
        <Action onClick={() => window.print()}>
          <Printer size={16} /> Print summary
        </Action>
      </div>
      <div className="mc-grid">
        <div className="mz-stack">
          <Panel>
            <div className="mc-poster compact">
              <img alt={title(c)} src={c.image} />
              <div>
                <span className="mz-kicker">{o.id}</span>
                <h2>{title(c)}</h2>
                <p>
                  {c.year}　 /　 {c.location}
                </p>
              </div>
            </div>
            <div className="mz-pad mz-stack">
              <div className="mz-line">
                <h2>
                  {stage === 'Paid'
                    ? 'Payment received'
                    : stage === 'Reserved'
                      ? 'Car reserved'
                      : 'Order status'}
                </h2>
                <Status>{stage}</Status>
              </div>
              {address && (
                <div className="mc-hint">
                  <Truck />
                  <div>
                    <strong>
                      {address.city} · {address.area}
                    </strong>
                    <small>
                      {address.name} · Preferred date {address.date}
                    </small>
                    {o.quote > 0 && <small>Delivery quote · {usd(o.quote)}</small>}
                  </div>
                </div>
              )}
              {o.method === 'Pickup' && (
                <div className="mc-hint">
                  <MapPin />
                  Pickup in {c.location} with {name(o.seller)}
                </div>
              )}
              {frozen ? (
                <p>Order changes are paused while support reviews the dispute.</p>
              ) : (
                <>
                  {buyer && payable(o) && (
                    <Action tone="primary" to={'/checkout?order=' + o.id}>
                      {stage === 'Quote ready'
                        ? 'Review delivery fee'
                        : stage === 'Reserved'
                          ? 'Pay balance'
                          : 'Complete payment'}{' '}
                      · {usd(due(o))}
                    </Action>
                  )}
                  {buyer && stage === 'Paid' && (
                    <>
                      <p>Choose how to receive the car. Pickup is included in the price.</p>
                      <Action tone="primary" onClick={() => setModal('Request delivery')}>
                        <Truck size={17} /> Request delivery
                      </Action>
                    </>
                  )}
                  {buyer && ['Paid', 'Quote requested', 'Quote ready'].includes(stage) && (
                    <Confirm
                      label="Choose pickup"
                      question={
                        'Collect from ' +
                        c.location +
                        ' at no additional cost? This cancels any delivery quote.'
                      }
                      onConfirm={() => change('pickup')}
                    />
                  )}
                  {admin && stage === 'Quote requested' && (
                    <Action tone="primary" onClick={() => setModal('Send quote')}>
                      Send quote
                    </Action>
                  )}
                  {stage === 'Quote requested' && !admin && (
                    <p>Waiting for the operations team to send a delivery quote.</p>
                  )}
                  {seller && stage === 'Pickup scheduled' && (
                    <Confirm
                      label="Ready for pickup"
                      question="Is the car ready for the buyer to collect?"
                      onConfirm={() => change('ready')}
                    />
                  )}
                  {seller && stage === 'Preparing' && (
                    <Confirm
                      label="Dispatch"
                      question="Mark this vehicle as in transit?"
                      onConfirm={() => change('dispatch')}
                    />
                  )}
                  {buyer && ['In transit', 'Ready for pickup'].includes(stage) && (
                    <Confirm
                      label="Confirm receipt"
                      question="Have you received this vehicle?"
                      onConfirm={() => change('receive')}
                    />
                  )}
                  {!buyer && payable(o) && <p>Awaiting buyer payment.</p>}
                </>
              )}
              {ticket && (
                <Action to={'/' + user.role + (admin ? '/disputes' : '/messages') + '?id=' + ticket.id}>
                  {frozen ? 'View dispute' : 'View resolution'}
                </Action>
              )}
              {buyer && !ticket && (
                <Action onClick={() => setModal('Report issue')}>Report issue</Action>
              )}
              {error && !modal && <p role="alert">{error}</p>}
            </div>
          </Panel>
          <Panel name="Order timeline">
            <ol className="mz-pad mc-events">
              {[...(o.events || [{ status: stage, time: o.time }])].reverse().map((event, i) => (
                <li key={i}>
                  {i === 0 ? <Clock3 size={19} /> : <CheckCircle2 size={19} />}
                  <div>
                    <b>{event.status}</b>
                    <small>{stamp(event.time)}</small>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <section className="mz-panel mc-summary">
          <span className="mz-kicker">MAZAD / Demo order</span>
          <h2>Order summary</h2>
          <div className="mc-ledger">
            <div>
              <span>Reference</span>
              <b>{o.id}</b>
            </div>
            <div>
              <span>Buyer</span>
              <b>{name(o.buyer)}</b>
            </div>
            <div>
              <span>Seller</span>
              <b>{name(o.seller)}</b>
            </div>
            <div>
              <span>Vehicle price</span>
              <b>{usd(o.amount)}</b>
            </div>
            {o.shippingFee > 0 && (
              <div>
                <span>Delivery fee</span>
                <b>{usd(o.shippingFee)}</b>
              </div>
            )}
            {paid != null && (
              <>
                <div>
                  <span>Paid in demo</span>
                  <b>{usd(paid)}</b>
                </div>
                <div>
                  <span>Outstanding balance</span>
                  <b>{usd(balance(o))}</b>
                </div>
              </>
            )}
            <div className="mc-total">
              <span>Order total</span>
              <strong>{usd(total(o))}</strong>
            </div>
          </div>
          <h2>Payment history</h2>
          {o.payments?.length ? (
            o.payments.map((p, i) => (
              <div className="mc-payment" key={i}>
                <div>
                  <b>{p.kind}</b>
                  <small>{stamp(p.time)}</small>
                </div>
                <b>{usd(p.amount)}</b>
              </div>
            ))
          ) : (
            <p>
              {o.payments
                ? 'No payment recorded yet.'
                : 'Earlier demo order. Payment history unavailable.'}
            </p>
          )}
          <small>Simulation only · Not proof of payment. No funds were transferred.</small>
        </section>
      </div>
      {modal && (
        <Modal
          name={modal}
          close={() => {
            setModal('')
            setError('')
          }}
        >
          <form className="mz-stack" onSubmit={submit}>
            {modal === 'Request delivery' ? (
              <>
                <small>Use sample details only. This request goes to the local admin dashboard.</small>
                <label>
                  Recipient
                  <input required name="name" defaultValue={user.name} maxLength="60" />
                </label>
                <label>
                  Destination city
                  <input required name="city" defaultValue={user.city || c.location} maxLength="45" />
                </label>
                <label>
                  Area
                  <input required name="area" placeholder="Abdoun" maxLength="80" />
                </label>
                <label>
                  Preferred delivery date
                  <input required type="date" name="date" min={localDate(Date.now())} />
                </label>
              </>
            ) : modal === 'Send quote' ? (
              <label>
                Delivery fee (USD)
                <input required type="number" name="fee" min="1" max="10000" />
              </label>
            ) : (
              <label>
                Explain the issue
                <textarea name="body" required maxLength="900" />
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <Action type="submit" tone="primary">
              {modal === 'Request delivery'
                ? 'Request a quote'
                : modal === 'Send quote'
                  ? 'Submit quote'
                  : 'Open dispute'}
            </Action>
          </form>
        </Modal>
      )}
    </div>
  )
}
