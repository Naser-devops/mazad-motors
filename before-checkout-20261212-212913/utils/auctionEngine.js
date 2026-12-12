// Pure auction rules. No DOM, React or localStorage dependencies.
export const BID_INCREMENT = 1000
const reserves = {
  'porsche-911-gt3-rs': 240000,
  'ferrari-f8-tributo': 310000,
  'nissan-gt-r': 120000,
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
export const formatUsd = (amount) => usd.format(amount)

function durationMs(clock) {
  const [hours, minutes, seconds] = clock.split(':').map(Number)
  return (hours * 3600 + minutes * 60 + seconds) * 1000
}

export function isAuctionOpen(lot, now) {
  return now < lot.endsAt
}

export function countdown(lot, now) {
  const remaining = Math.max(0, Math.ceil((lot.endsAt - now) / 1000))
  const parts = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
  return parts.map((part) => String(part).padStart(2, '0')).join(':')
}

export function minimumBid(lot) {
  return lot.highestBid + lot.increment
}

export function reserveMet(lot) {
  return lot.bidCount > 0 && lot.highestBid >= lot.reservePrice
}

export function validateBid(lot, amount, now) {
  if (!isAuctionOpen(lot, now)) return 'This auction has ended.'
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > Number.MAX_SAFE_INTEGER - lot.increment) {
    return 'Enter a valid whole-dollar amount.'
  }
  if (amount < minimumBid(lot)) return `Minimum bid is ${formatUsd(minimumBid(lot))}.`
  return ''
}

export function createLot(car, now) {
  if (car.publishedAt)
    return {
      id: car.id,
      endsAt: (car.publishedAt || now) + durationMs(car.timeLeft),
      increment: BID_INCREMENT,
      reservePrice: car.reserve,
      highestBid: car.price,
      highestBidder: null,
      userLastBid: null,
      bidCount: 0,
      history: [],
    }
  return {
    id: car.id,
    endsAt: now + durationMs(car.timeLeft),
    increment: BID_INCREMENT,
    reservePrice: reserves[car.id] ?? car.price,
    highestBid: car.price,
    highestBidder: 'Driver 82',
    userLastBid: null,
    bidCount: 2,
    history: [
      { id: 'initial-2', bidder: 'Driver 82', amount: car.price, time: now - 60000 },
      { id: 'initial-1', bidder: 'Driver 19', amount: car.price - BID_INCREMENT, time: now - 120000 },
    ],
  }
}

export function createLots(cars, now) {
  return Object.fromEntries(
    cars.filter((car) => car.type === 'auction').map((car) => [car.id, createLot(car, now)]),
  )
}

export function restoreLots(cars, stored, now) {
  const fresh = createLots(cars, now)
  for (const id of Object.keys(fresh)) {
    const value = stored?.[id]
    const baseline = fresh[id]
    if (
      value &&
      value.id === id &&
      Number.isSafeInteger(value.endsAt) &&
      value.endsAt > 0 &&
      value.increment === baseline.increment &&
      value.reservePrice === baseline.reservePrice &&
      Number.isSafeInteger(value.highestBid) &&
      value.highestBid >= baseline.highestBid &&
      value.highestBid <= Number.MAX_SAFE_INTEGER - value.increment &&
      (['You', 'Driver 82', 'Driver 19'].includes(value.highestBidder) ||
        value.highestBidder === null) &&
      (value.userLastBid === null ||
        (Number.isSafeInteger(value.userLastBid) &&
          value.userLastBid >= baseline.highestBid &&
          value.userLastBid <= value.highestBid)) &&
      (value.highestBidder !== 'You' || value.userLastBid === value.highestBid) &&
      Number.isSafeInteger(value.bidCount) &&
      value.bidCount >= baseline.bidCount &&
      Array.isArray(value.history) &&
      value.history.length === Math.min(30, value.bidCount) &&
      value.history.every(
        (bid) =>
          typeof bid.id === 'string' &&
          typeof bid.bidder === 'string' &&
          Number.isSafeInteger(bid.amount) &&
          Number.isSafeInteger(bid.time),
      ) &&
      (value.bidCount === 0
        ? value.highestBidder === null
        : value.history[0].amount === value.highestBid &&
          value.history[0].bidder === value.highestBidder)
    ) {
      fresh[id] = value
    }
  }
  return fresh
}

export function auctionReducer(state, action) {
  const lot = state.lots[action.id]
  if (!lot) return state

  const report = (kind, message, next = lot) => ({
    ...state,
    lots: next === lot ? state.lots : { ...state.lots, [lot.id]: next },
    feedback: { ...state.feedback, [lot.id]: { kind, message } },
  })

  if (action.type === 'CLEAR_FEEDBACK') {
    if (!state.feedback[lot.id]) return state
    return { ...state, feedback: { ...state.feedback, [lot.id]: null } }
  }

  if (action.type === 'RESTART_DEMO') {
    if (isAuctionOpen(lot, action.now) || action.car.id !== lot.id) return state
    return report(
      'info',
      'Demo auction restarted.',
      createLot(
        action.car.publishedAt ? { ...action.car, publishedAt: action.now } : action.car,
        action.now,
      ),
    )
  }

  if (action.type === 'END_DEMO') {
    if (!isAuctionOpen(lot, action.now)) return state
    return report('info', 'Demo auction ended.', { ...lot, endsAt: action.now })
  }

  if (action.type !== 'PLACE_BID' && action.type !== 'SIMULATE_BID') return state

  const simulated = action.type === 'SIMULATE_BID'
  const bidder = simulated ? 'Driver 82' : 'You'
  const amount = simulated ? minimumBid(lot) : action.amount

  // Validate against CURRENT state, including time and highest bid.
  const error = validateBid(lot, amount, action.now)
  if (error) return report('error', error)

  const bid = {
    id: `bid-${lot.bidCount + 1}`,
    bidder,
    owner: simulated ? null : action.owner,
    amount,
    time: action.now,
  }

  const next = {
    ...lot,
    highestBid: amount,
    highestBidder: bidder,
    userLastBid: simulated ? lot.userLastBid : amount,
    bidCount: lot.bidCount + 1,
    history: [bid, ...lot.history].slice(0, 30),
  }

  return report(
    simulated ? 'info' : 'success',
    simulated
      ? `A demo bidder placed ${formatUsd(amount)}.`
      : `Bid accepted. You are leading at ${formatUsd(amount)}.`,
    next,
  )
}
