import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  CircleAlert,
  Wallet,
  ShieldCheck,
  CarFront,
} from 'lucide-react'
import { useDesk } from '../account/useDesk'
import { Action, Panel, Empty } from '../../components/dashboard/Kit'
import { payNew, updateOrder, details, title } from '../../services/garage'
import { reserveMet, formatUsd as usd } from '../../utils/auctionEngine'
import { balance, due, orderUrl, DEPOSIT, makeOrder, payable } from '../../utils/orderFlow'
import '../../styles/checkout.css'

export default function Checkout() {
  const [params] = useSearchParams()
  const d = useDesk()
  const id = params.get('order')
  const order = d.orders.find((o) => o.id === id)
  const car = id ? order && d.car(order.car) : d.market.inventory.find((c) => c.id === params.get('car'))
  const lot = car && d.market.lots[car.id]
  const unavailable =
    !car ||
    (id &&
      (!order || !payable(order) || d.disputes.some((t) => t.order === id && t.status === 'Open'))) ||
    (!id &&
      car.type === 'auction' &&
      (!lot || car.active || lot.history[0]?.owner !== d.user.id || !reserveMet(lot)))
  if (unavailable)
    return (
      <div className="mz mz-contact">
        <Empty>
          Checkout unavailable. Check the vehicle, order status or any open dispute.
          <Action to="/buyer/orders">My purchases</Action>
        </Empty>
      </div>
    )
  return <Review key={id || car.id} d={d} car={car} order={order} />
}

function Review({ d, car, order }) {
  const [deposit, setDeposit] = useState(false)
  const [step, setStep] = useState('review')
  const navigate = useNavigate()
  const current =
    order ||
    makeOrder('', car, d.user.id, car.price, 0, car.type === 'auction' ? 'Auction win' : 'Direct sale')
  const canSplit = current.status === 'Awaiting payment' && current.amount > DEPOSIT
  const shipping = current.status === 'Quote ready'
  const amount = due(current, deposit)
  const remaining = shipping ? 0 : balance(current) - amount
  const back = order ? orderUrl('buyer', order.id) : details(car)
  const changeStep = (next) => {
    setStep(next)
    window.scrollTo(0, 0)
  }
  function approve() {
    const payment = { deposit, amount }
    const id = order ? updateOrder(order, d.user, 'pay', payment) : payNew(car, d.user, payment)
    if (id) navigate(orderUrl('buyer', id), { replace: true })
    else changeStep('error')
  }
  const heading =
    step === 'review' ? 'Review order' : step === 'pay' ? 'PayPal review' : 'Payment failed'
  return (
    <div className="mz mc-page">
      <div className="mc-top">
        <Link className="mc-back" to={back}>
          <ArrowLeft size={16} /> {order ? 'Back to order' : 'Back to vehicle'}
        </Link>
        <div className="mc-steps">
          <b>01</b> Review <i />
          <b className={step === 'review' ? 'muted' : ''}>02</b> Payment
        </div>
      </div>
      <div className="mc-grid">
        <div className="mz-stack">
          <div className="mc-poster">
            <img src={car.image} alt={title(car)} />
            <div>
              <span className="mz-kicker">{current.source}</span>
              <h2>{title(car)}</h2>
              <p>
                {car.year}　 /　 {car.mileage.toLocaleString('en-US')} km　 /　 {car.location}
              </p>
            </div>
          </div>
          <Panel>
            <div className="mc-facts">
              <div>
                <CarFront />
                <div>
                  <small>Seller</small>
                  <b>{d.name(car.seller)}</b>
                </div>
              </div>
              <div>
                <MapPin />
                <div>
                  <small>{shipping ? 'Delivery destination' : 'Pickup location'}</small>
                  <b>{shipping ? current.destination.city : car.location}</b>
                </div>
              </div>
            </div>
          </Panel>
          <div className="mc-hint">
            <ShieldCheck size={21} />
            <p>
              {shipping
                ? 'Approve the quote to release your vehicle for dispatch.'
                : 'Pickup is included. You can request a delivery quote after the vehicle is paid in full.'}
            </p>
          </div>
        </div>
        <section className="mz-panel mc-summary">
          <span className="mz-kicker">
            <span /> Checkout　/　Simulation
          </span>
          <h1>
            {heading}
            <i>.</i>
          </h1>
          {step === 'error' ? (
            <div className="mz-stack">
              <CircleAlert size={36} color="#ff857a" />
              <p role="alert">Payment was not completed. No new payment was recorded.</p>
              <Action tone="primary" onClick={() => changeStep('review')}>
                Return to checkout
              </Action>
              <Action to={back}>Cancel</Action>
            </div>
          ) : (
            <>
              {step === 'review' && canSplit && (
                <fieldset className="mc-options">
                  <legend>Choose payment</legend>
                  {[
                    [false, 'Pay in full', current.amount],
                    [true, 'Pay a deposit', DEPOSIT],
                  ].map(([value, label, cost]) => (
                    <label key={label} className={value === deposit ? 'selected' : ''}>
                      <input
                        type="radio"
                        name="plan"
                        checked={value === deposit}
                        onChange={() => setDeposit(value)}
                      />
                      <span>{label}</span>
                      <b>{usd(cost)}</b>
                    </label>
                  ))}
                </fieldset>
              )}
              {step === 'pay' && (
                <div className="mc-hint">
                  <Wallet size={23} />
                  <div>
                    <strong>PayPal · Demo</strong>
                    <small>Simulate a response without signing in or entering payment details.</small>
                  </div>
                </div>
              )}
              <div className="mc-ledger">
                <div>
                  <span>Vehicle price</span>
                  <b>{usd(current.amount)}</b>
                </div>
                {current.paid > 0 && (
                  <div>
                    <span>Already paid</span>
                    <b>{usd(current.paid)}</b>
                  </div>
                )}
                {shipping && (
                  <div>
                    <span>Delivery quote</span>
                    <b>{usd(current.quote)}</b>
                  </div>
                )}
                <div>
                  <span>Payment</span>
                  <b>
                    {shipping
                      ? 'Delivery fee'
                      : deposit
                        ? 'Deposit'
                        : current.paid
                          ? 'Balance'
                          : 'Full price'}
                  </b>
                </div>
                <div>
                  <span>Balance after payment</span>
                  <b>{usd(remaining)}</b>
                </div>
                <div className="mc-total">
                  <span>
                    Due now <small>USD</small>
                  </span>
                  <strong>{usd(amount)}</strong>
                </div>
              </div>
              <div className="mz-stack">
                {step === 'review' ? (
                  <>
                    <Action tone="primary" onClick={() => changeStep('pay')}>
                      Continue to PayPal demo <ArrowRight size={17} />
                    </Action>
                    <Action to={back}>Cancel checkout</Action>
                  </>
                ) : (
                  <>
                    <Action tone="primary" onClick={approve}>
                      <Check size={17} /> Simulate approval
                    </Action>
                    <Action onClick={() => changeStep('error')}>Simulate decline</Action>
                    <button className="mc-subtle" onClick={() => changeStep('review')}>
                      Edit payment
                    </button>
                  </>
                )}
                <small className="mc-subtle">Local demo only. No funds will move.</small>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
