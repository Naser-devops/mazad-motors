import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext.js'
import { useState } from 'react'
import Button from '../ui/Button.jsx'
import Input from '../ui/Input.jsx'
import Badge from '../ui/Badge.jsx'
import { useAuctions } from '../../context/AuctionContext.js'
import {
  countdown,
  formatUsd,
  isAuctionOpen,
  minimumBid,
  reserveMet,
  validateBid,
} from '../../utils/auctionEngine.js'

function AuctionPanel({ car }) {
  const { lots, feedback, now, placeBid, simulateBid, endDemo, restartDemo, clearFeedback } =
    useAuctions()
  const lot = lots[car.id]
  const { user } = useAuth()
  const canBid = user?.role === 'buyer'
  // Before account support, rows labelled "You" had no owner. Keep them anonymous.
  function bidderLabel(bid) {
    if (!bid) return 'No bids yet'
    if (bid.bidder !== 'You') return bid.bidder
    return canBid && bid.owner === user.id ? 'You' : 'Demo buyer'
  }
  const [amount, setAmount] = useState('')
  const [reviewAmount, setReviewAmount] = useState(null)

  const active = isAuctionOpen(lot, now)
  const reserve = reserveMet(lot)
  const leading = bidderLabel(lot.history[0]) === 'You'
  const outbid = !leading && lot.history.some((bid) => bidderLabel(bid) === 'You')
  const minimum = minimumBid(lot)
  const error = amount === '' ? '' : validateBid(lot, Number(amount), now)
  const reviewError = reviewAmount === null ? '' : validateBid(lot, reviewAmount, now)
  const notice = feedback[car.id]

  function handleReview(event) {
    event.preventDefault()
    if (amount.trim() && !validateBid(lot, Number(amount), Date.now())) {
      clearFeedback(car.id)
      setReviewAmount(Number(amount))
    }
  }

  function confirmBid() {
    placeBid(car.id, reviewAmount)
    setReviewAmount(null)
    setAmount('')
  }

  function restart() {
    setAmount('')
    setReviewAmount(null)
    restartDemo(car.id)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 pb-5 border-b border-graphite">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-steel">Time left</span>
          <time className={`font-semibold tabular-nums ${active ? 'text-racing' : 'text-steel'}`}>
            {countdown(lot, now)}
          </time>
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-steel">Reserve</span>
          <span className={reserve ? 'text-success font-semibold' : 'text-warning font-semibold'}>
            {reserve ? 'Met' : 'Not met'}
          </span>
        </div>
      </div>

      <div>
        <p className="uppercase text-xs tracking-widest text-steel">
          {lot.bidCount ? 'Highest bid' : 'Starting price'}
        </p>
        <p className="font-heading text-[clamp(2.2rem,5vw,3rem)] font-bold mt-2 break-words tabular-nums">
          {formatUsd(lot.highestBid)}
        </p>
        <p className="text-sm text-steel mt-2">
          {lot.bidCount} {lot.bidCount === 1 ? 'bid' : 'bids'} · USD
        </p>
      </div>

      {active && (leading || outbid) && (
        <div aria-live="polite">
          <Badge variant={leading ? 'live' : 'rejected'}>
            {leading ? 'YOU ARE LEADING' : 'OUTBID — PLACE A HIGHER BID'}
          </Badge>
        </div>
      )}

      {!active ? (
        <div className="rounded-lg bg-night border border-graphite p-4 flex flex-col gap-3">
          <h2 className="font-heading text-xl font-bold">Auction ended</h2>
          <p className="text-sm text-steel">
            {!reserve
              ? 'Reserve not met. No sale.'
              : leading
                ? 'You were the highest bidder in this demo.'
                : 'Winning bidder: ' + bidderLabel(lot.history[0]) + '.'}
          </p>
          {canBid && !(lot.history[0]?.owner && reserve) && (
            <Button variant="outline" onClick={restart}>
              Restart Demo Auction
            </Button>
          )}
          {!user && (
            <Link className="text-racing" to={'/login?intent=bid&car=' + car.id}>
              Sign In to Restart Demo
            </Link>
          )}
        </div>
      ) : !canBid ? (
        user ? (
          <p className="rounded-lg bg-night p-4 text-sm text-steel">
            Only buyers can place bids. Sign out to try the Buyer demo.
          </p>
        ) : (
          <Link
            className="rounded-lg bg-racing px-5 py-3 text-center font-semibold text-night"
            to={'/login?intent=bid&car=' + car.id}
          >
            Sign In to Bid
          </Link>
        )
      ) : reviewAmount !== null ? (
        <div
          className="rounded-lg bg-night border border-graphite p-4 flex flex-col gap-4"
          aria-label="Review your bid"
        >
          <h2 className="font-heading font-bold text-xl">Review your bid</h2>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-steel">Current highest</span>
            <strong>{formatUsd(lot.highestBid)}</strong>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm">Your bid</span>
            <strong className="text-racing text-xl">{formatUsd(reviewAmount)}</strong>
          </div>
          <p className="text-xs text-steel">This is a demo. No real bid or payment is submitted.</p>
          {reviewError && (
            <p role="alert" className="text-sm text-danger">
              {reviewError}
            </p>
          )}
          <Button disabled={Boolean(reviewError)} onClick={confirmBid}>
            Confirm Bid
          </Button>
          <Button variant="outline" onClick={() => setReviewAmount(null)}>
            Edit Amount
          </Button>
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={handleReview}>
          <Input
            id="auction-bid"
            label="Your Bid (USD)"
            type="number"
            placeholder={String(minimum)}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              clearFeedback(car.id)
            }}
            error={error}
            required
          />
          <p className="text-xs text-steel">
            Minimum bid {formatUsd(minimum)} · Increment {formatUsd(lot.increment)}
          </p>
          <Button type="submit" disabled={amount.trim() === '' || Boolean(error)}>
            Review Bid
          </Button>
        </form>
      )}

      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border border-graphite bg-night p-3 text-sm ${notice.kind === 'error' ? 'text-danger' : notice.kind === 'success' ? 'text-success' : 'text-steel'}`}
        >
          {notice.message}
        </div>
      )}

      <div className="border-t border-graphite pt-5">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-steel mb-3">Bid activity</h2>
        <ol className="space-y-3">
          {lot.history.slice(0, 6).map((bid) => (
            <li key={bid.id} className="flex items-center justify-between gap-3 text-sm">
              <span className={bidderLabel(bid) === 'You' ? 'text-racing font-semibold' : 'text-steel'}>
                {bidderLabel(bid)}
              </span>
              <span className="font-semibold tabular-nums">{formatUsd(bid.amount)}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="border-t border-graphite pt-5 flex flex-col gap-3">
        <p className="text-xs text-steel">
          DEMO MODE · Stored only in this browser. No real users, orders or payments.
        </p>
        {active && canBid && (
          <>
            <Button variant="outline" onClick={() => simulateBid(car.id)}>
              Simulate Competing Bid
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setReviewAmount(null)
                endDemo(car.id)
              }}
            >
              End Demo Auction
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

export default AuctionPanel
