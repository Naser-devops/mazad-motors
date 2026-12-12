import { Link } from 'react-router'
import {
  Heart,
  Gavel,
  Trophy,
  Handshake,
  Package,
  CarFront,
  Radio,
  ClipboardList,
  ShieldAlert,
  Users,
  ArrowRight,
  Clock3,
  ArrowUpRight,
} from 'lucide-react'
import { Action, Row, Panel, Empty } from '../../components/dashboard/Kit'
import { title, details } from '../../services/garage'
import { formatUsd as usd } from '../../utils/auctionEngine'
import tunnel from '../../assets/images/porsche-tunnel.webp'
import { cars } from '../../data/cars'

function Spotlight({ d }) {
  const { admin, buyer, live, market, waiting, queued, car, standing, auctions, vehicles } = d
  const focus =
    live.find((c) => standing(c) === 'Outbid') ||
    live[0] ||
    auctions.find((c) => standing(c) === 'Won' && !['Reserved', 'Sold'].includes(d.status(c))) ||
    market.liveAuctions[0] ||
    market.inventory[0]
  const offer = waiting[0]
  const featured = buyer
    ? focus
    : admin
      ? queued[0]
      : offer
        ? car(offer.car)
        : vehicles.find((c) => ['Live', 'Published'].includes(d.status(c)))
  let label, heading, copy, url, action
  if (admin) {
    label = 'Approval queue'
    heading = queued.length
      ? queued.length + ' listing' + (queued.length === 1 ? '' : 's') + ' to review'
      : 'Queue cleared'
    copy = featured
      ? title(featured) + '  ·  ' + featured.location + '  /  ' + usd(featured.price)
      : 'All submissions reviewed. Check the auction room.'
    url = featured ? '/admin/listings?review=1' : '/admin/auctions'
    action = featured ? 'Start review' : 'Monitor auctions'
  } else if (buyer) {
    label = focus
      ? auctions.includes(focus)
        ? standing(focus)
        : focus.active
          ? 'Live auction'
          : focus.type === 'auction'
            ? 'Auction ended'
            : 'Spotlight'
      : 'Marketplace'
    heading = focus ? title(focus) : 'Find your next drive'
    copy = focus
      ? usd(focus.price) +
        '  /  ' +
        (focus.type === 'auction'
          ? market.lots[focus.id].bidCount + (market.lots[focus.id].bidCount === 1 ? ' bid' : ' bids')
          : 'Direct sale') +
        '  /  ' +
        focus.location
      : 'Discover the latest listings.'
    url = focus ? details(focus) : '/marketplace'
    action = focus?.active ? 'Open auction' : focus ? 'View car' : 'Browse cars'
  } else {
    label = offer ? 'Incoming offer' : 'Inventory'
    heading = offer ? usd(offer.amount) : featured ? title(featured) : 'List your first car'
    copy = offer
      ? title(featured) + '  /  Asking ' + usd(featured.price)
      : featured
        ? usd(featured.price) + '  /  ' + featured.location
        : 'Create a listing and submit it for review.'
    url = offer ? '/seller/offers' : featured ? '/seller/listings' : '/seller/add-car'
    action = offer ? 'Review offer' : featured ? 'Manage listings' : 'Add vehicle'
  }
  return (
    <section className="mz-hero">
      <img alt="" src={admin ? tunnel : featured?.image || cars[0].image} />
      <div className="mz-hero-text">
        <span className="mz-kicker">
          <span />
          {label}
        </span>
        <h2>{heading}</h2>
        <p>{copy}</p>
        <Action to={url} tone="bright">
          {action}
          <ArrowRight size={16} />
        </Action>
      </div>
      {buyer && focus?.active && (
        <div className="mz-clock">
          <Clock3 size={16} /> {focus.timeLeft}
        </div>
      )}
    </section>
  )
}
function Metrics({ d }) {
  const {
    buyer,
    admin,
    auctions,
    live,
    standing,
    favorites,
    waiting,
    orders,
    vehicles,
    queued,
    users,
    disputes,
  } = d
  const stats = buyer
    ? [
        ['Active bids', live.length, Gavel, 'auctions'],
        ['Leading', live.filter((c) => standing(c) === 'Leading').length, Trophy, 'auctions'],
        ['Watchlist', favorites.length, Heart, 'saved'],
        ['Purchases', orders.length, Package, 'orders'],
      ]
    : admin
      ? [
          ['Pending review', queued.length, ClipboardList, 'listings?review=1'],
          ['Live auctions', live.length, Radio, 'auctions'],
          ['Open disputes', disputes.filter((t) => t.status === 'Open').length, ShieldAlert, 'disputes'],
          ['Members', users.length, Users, 'users'],
        ]
      : [
          ['Vehicles', vehicles.length, CarFront, 'listings'],
          [
            'Total bids',
            auctions.reduce((n, c) => n + d.market.lots[c.id].bidCount, 0),
            Gavel,
            'auctions',
          ],
          ['New offers', waiting.length, Handshake, 'offers'],
          ['Orders', orders.length, Package, 'orders'],
        ]
  return (
    <div className="mz-metrics">
      {stats.map(([label, value, Icon, path]) => (
        <Link key={label} to={'/' + d.user.role + '/' + path}>
          <div>
            <span>{label}</span>
            <strong>{String(value).padStart(2, '0')}</strong>
          </div>
          <Icon size={21} />
        </Link>
      ))}
    </div>
  )
}

function Breakdown({ d }) {
  const { admin, buyer, auctions, standing, vehicles, status, favorites } = d
  const items = buyer ? (auctions.length ? auctions : favorites) : vehicles
  const parts = {}
  for (const c of items) {
    const label = buyer
      ? auctions.length
        ? standing(c)
        : c.type === 'sale'
          ? 'Direct sale'
          : status(c)
      : status(c)
    parts[label] = (parts[label] || 0) + 1
  }
  const colors = ['#ff610d', '#f1c38e', '#767982', '#77ddb7', '#c7a2e3', '#a7c8f7', '#ff857a', '#edeef0']
  let start = 0
  const segments = Object.entries(parts).map(([key, n], i) => {
    const segment = { key, n, color: colors[i], offset: start, share: (n * 100) / items.length }
    start += segment.share
    return segment
  })
  return (
    <Panel
      name={
        buyer
          ? auctions.length
            ? 'Bid position'
            : 'Watchlist mix'
          : admin
            ? 'Listing status'
            : 'Inventory mix'
      }
    >
      {!items.length ? (
        <Empty>Activity will appear here.</Empty>
      ) : (
        <div className="mz-chart">
          <div className="mz-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              {segments.map((s) => (
                <circle
                  key={s.key}
                  cx="60"
                  cy="60"
                  r="51"
                  pathLength="100"
                  fill="none"
                  stroke={s.color}
                  strokeWidth="12"
                  strokeDasharray={
                    Math.max(0.1, s.share - (segments.length === 1 ? 0 : Math.min(1, s.share / 3))) +
                    ' 100'
                  }
                  strokeDashoffset={-s.offset}
                />
              ))}
            </svg>
            <div>
              <strong>{items.length}</strong>
              <small>{buyer && auctions.length ? 'Auctions' : 'Vehicles'}</small>
            </div>
          </div>
          <div className="mz-legend">
            {segments.map((s) => (
              <div key={s.key}>
                <span style={{ background: s.color }} />
                {s.key}
                <b>{s.n}</b>
              </div>
            ))}
          </div>
        </div>
      )}
    </Panel>
  )
}
export default function Overview({ d }) {
  const {
    buyer,
    admin,
    queued,
    vehicles,
    live,
    auctions,
    favorites,
    market,
    waiting,
    standing,
    status,
    car,
  } = d
  const recent = [...auctions].sort(
    (a, b) => (market.lots[b.id].history[0]?.time || 0) - (market.lots[a.id].history[0]?.time || 0),
  )
  const rows = buyer
    ? recent.length
      ? recent
      : favorites.length
        ? favorites
        : market.inventory
    : admin
      ? [...queued, ...live, ...vehicles]
      : [...waiting.map((o) => car(o.car)), ...queued, ...live, ...vehicles]
  const path = buyer
    ? recent.length
      ? '/buyer/auctions'
      : favorites.length
        ? '/buyer/saved'
        : '/marketplace'
    : admin
      ? '/admin/listings'
      : '/seller/listings'
  return (
    <>
      <Spotlight d={d} />
      <Metrics d={d} />
      <div className="mz-split">
        <Panel
          name={
            buyer
              ? recent.length
                ? 'Recent bids'
                : favorites.length
                  ? 'On your watchlist'
                  : 'Explore cars'
              : admin
                ? 'Action queue'
                : 'Vehicle activity'
          }
          to={path}
        >
          {rows.length ? (
            [...new Set(rows)].slice(0, 4).map((c) => {
              const offer = !buyer && !admin && waiting.find((o) => o.car === c.id)
              const destination = buyer
                ? ['Reserved', 'Sold'].includes(status(c))
                  ? '/buyer/orders'
                  : details(c)
                : offer
                  ? '/seller/offers'
                  : c.status === 'Pending'
                    ? path + '?review=1&id=' + c.id
                    : c.active
                      ? '/' + d.user.role + '/auctions'
                      : path + '?id=' + c.id
              return (
                <Row
                  key={c.id}
                  car={c}
                  info={c.year + '  ·  ' + c.location}
                  detail={offer ? usd(offer.amount) : usd(c.price)}
                  status={offer ? 'New offer' : buyer && recent.length ? standing(c) : status(c)}
                >
                  <Action aria-label={'Open ' + title(c)} to={destination}>
                    <ArrowUpRight size={17} />
                  </Action>
                </Row>
              )
            })
          ) : (
            <Empty>Your listings will appear here.</Empty>
          )}
        </Panel>
        <div className="mz-stack">
          <Breakdown d={d} />
          <Panel
            name={admin ? 'Support desk' : 'Inbox'}
            to={admin ? '/admin/inquiries' : '/' + d.user.role + '/messages'}
          >
            {d.threads.length ? (
              d.threads.slice(0, 2).map((t) => (
                <Link
                  className="mz-note"
                  key={t.id}
                  to={
                    '/' +
                    d.user.role +
                    '/' +
                    (admin ? (t.kind === 'Dispute' ? 'disputes' : 'inquiries') : 'messages') +
                    '?id=' +
                    t.id
                  }
                >
                  <strong>{t.subject}</strong>
                  <small>{t.messages.at(-1).body}</small>
                </Link>
              ))
            ) : (
              <Empty>No messages yet.</Empty>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
