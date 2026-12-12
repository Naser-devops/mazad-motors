import { useAuth } from '../../context/AuthContext'
import { useAuctions } from '../../context/AuctionContext'
import { useGarage, listings, previousCar, openOffer } from '../../services/garage'
import { people } from '../../services/demoAuth'
import { reserveMet } from '../../utils/auctionEngine'

export function useDesk() {
  const { user } = useAuth()
  const db = useGarage(),
    market = useAuctions()
  const { catalog, lots, inventory } = market
  const { id, role } = user
  const admin = role === 'admin',
    buyer = role === 'buyer'
  const mine = (item) => admin || item[role] === id
  const users = people()
  const name = (id) => users.find((p) => p.id === id)?.name || 'Local member'
  const all = listings(db)
    .map((c) => catalog.find((x) => x.id === c.id) || c)
    .concat(previousCar)
  const car = (id) => all.find((c) => c.id === id)
  const orders = db.orders.filter(mine)
  const status = (c) =>
    db.orders.some((o) => o.car === c.id)
      ? db.orders.some((o) => o.car === c.id && ['Awaiting payment', 'Reserved'].includes(o.status))
        ? 'Reserved'
        : 'Sold'
      : db.hidden.includes(c.id)
        ? 'Hidden'
        : c.status !== 'Published'
          ? c.status
          : c.type === 'sale'
            ? 'Published'
            : c.active
              ? 'Live'
              : 'Ended'
  const vehicles = all.filter((c) => mine(c) && (!admin || c.status !== 'Draft'))
  const queued = vehicles.filter((c) => c.status === 'Pending')
  const favorites = inventory.filter((c) => db.saved[id]?.includes(c.id))
  const offers = db.offers.filter(mine)
  const waiting = offers.filter(
    (o) => openOffer(o) && (buyer ? o.status === 'Countered' : o.status === 'Pending'),
  )
  const threads = db.threads.filter((t) => (admin ? t.kind !== 'Message' : mine(t)))
  const disputes = threads.filter((t) => t.kind === 'Dispute')
  const inquiries = threads.filter((t) => t.kind === 'Inquiry')
  const auctions = catalog.filter(
    (c) => c.type === 'auction' && (buyer ? lots[c.id].history.some((b) => b.owner === id) : mine(c)),
  )
  const live = auctions.filter((c) => c.active)
  function standing(c) {
    const l = lots[c.id],
      leading = l.history[0]?.owner === id
    if (!buyer) return status(c)
    if (c.active) return leading ? 'Leading' : 'Outbid'
    return leading && reserveMet(l) ? 'Won' : 'Lost'
  }
  return {
    user,
    db,
    market,
    users,
    name,
    car,
    admin,
    buyer,
    orders,
    status,
    vehicles,
    queued,
    favorites,
    offers,
    waiting,
    threads,
    disputes,
    inquiries,
    auctions,
    live,
    standing,
  }
}
