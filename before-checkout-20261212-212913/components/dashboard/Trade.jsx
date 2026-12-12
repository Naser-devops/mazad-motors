import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Heart, Mail } from 'lucide-react'
import { useAuctions } from '../../context/AuctionContext'
import { useAuth } from '../../context/AuthContext'
import { useGarage, watch, checkout, message, save, uid, title, openOffer } from '../../services/garage'
import { formatUsd, reserveMet } from '../../utils/auctionEngine'
import { Action, Modal, Confirm } from './Kit'

export default function Trade({ car }) {
  const { user } = useAuth(),
    db = useGarage(),
    { lots } = useAuctions(),
    navigate = useNavigate()
  const [mode, setMode] = useState('')
  const saved = db.saved[user.id]?.includes(car.id)
  const pending = db.offers.find((o) => o.car === car.id && o.buyer === user.id && openOffer(o))
  const thread = db.threads.find((t) => t.car === car.id && t.buyer === user.id)
  const lot = lots[car.id]
  const won = lot && !car.active && lot.history[0]?.owner === user.id && reserveMet(lot)
  function submit(e) {
    e.preventDefault()
    const value = new FormData(e.currentTarget).get('value').trim()
    if (!value) return
    const common = { buyer: user.id, seller: car.seller, car: car.id }
    if (mode === 'Make offer') {
      if (
        save({
          offers: [
            { ...common, id: uid(), amount: Number(value), status: 'Pending', time: Date.now() },
            ...db.offers,
          ],
        })
      )
        navigate('/buyer/offers')
    } else if (message(user, value, thread || { ...common, subject: title(car), kind: 'Message' }))
      navigate('/buyer/messages')
  }
  return (
    <div className="mz mz-stack">
      {(!lot || won) && (
        <Confirm
          tone="primary"
          label={(won ? 'Claim win · ' : 'Buy now · ') + formatUsd(car.price)}
          question={
            'Create a demo order for ' +
            title(car) +
            ' at ' +
            formatUsd(car.price) +
            '? No money will be charged.'
          }
          onConfirm={() => {
            if (checkout(car, user.id)) navigate('/buyer/orders')
          }}
        />
      )}
      {!lot &&
        (pending ? (
          <Link className="mz-link" to="/buyer/offers">
            View my offer · {formatUsd(pending.amount)} ↗
          </Link>
        ) : (
          <Action onClick={() => setMode('Make offer')}>Make offer</Action>
        ))}
      <div className="mz-actions">
        <Action aria-pressed={!!saved} onClick={() => watch(user, car)}>
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'Saved' : 'Save car'}
        </Action>
        <Action onClick={() => setMode('Message seller')}>
          <Mail size={16} /> Message seller
        </Action>
      </div>
      {mode && (
        <Modal name={mode} close={() => setMode('')}>
          <form onSubmit={submit} className="mz-stack">
            <p>{title(car)} · Demo only</p>
            {mode === 'Make offer' ? (
              <label>
                Offer (USD)
                <input name="value" type="number" required min="1" max={car.price - 1} />
              </label>
            ) : (
              <label>
                Your message
                <textarea name="value" required maxLength="900" />
              </label>
            )}
            <Action type="submit" tone="primary">
              {mode === 'Make offer' ? 'Send offer' : 'Send message'}
            </Action>
          </form>
        </Modal>
      )}
    </div>
  )
}
