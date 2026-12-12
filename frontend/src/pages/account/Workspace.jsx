import Profile from './Profile'
import Orders from './Orders'
import '../../styles/checkout.css'
import { useState } from 'react'
import { Link, NavLink, Navigate, useNavigate, useParams } from 'react-router'
import {
  UserRound,
  LayoutGrid,
  CarFront,
  Heart,
  Gavel,
  Handshake,
  Package,
  MessagesSquare,
  LogOut,
  Users,
  ShieldAlert,
  Mail,
  ArrowUpRight,
  Plus,
  Menu,
  X,
  Store,
  ChevronsRight,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Action } from '../../components/dashboard/Kit'
import { useDesk } from './useDesk'
import Overview from './Overview'
import { Offers, Threads } from './Activity'
import Auctions from './Auctions'
import Favorites from '../buyer/Favorites'
import Editor from '../seller/Editor'
import Inventory from '../seller/Inventory'
import Members from '../admin/Members'

export default function Workspace() {
  const d = useDesk(),
    { user, admin, buyer, waiting, queued, disputes, inquiries, favorites } = d
  const { signOut } = useAuth()
  const { '*': page = '' } = useParams()
  const [menu, setMenu] = useState(false)
  const navigate = useNavigate()
  const base = '/' + user.role
  const home = buyer ? 'My Garage' : admin ? 'Operations' : 'Seller Studio'
  const count = (arr) => arr.filter((t) => t.status === 'Open').length
  const pages = [
    ['', 'Overview', LayoutGrid, Overview],
    ...(!buyer ? [['listings', 'Listings', CarFront, Inventory, queued.length]] : []),
    ['auctions', buyer ? 'My bids' : admin ? 'Auctions' : 'My auctions', Gavel, Auctions],
    ...(buyer ? [['saved', 'Watchlist', Heart, Favorites, favorites.length]] : []),
    ...(!admin
      ? [['offers', 'Offers', Handshake, Offers, waiting.length]]
      : [['users', 'Users', Users, Members]]),
    [
      'orders',
      buyer ? 'Purchases' : admin ? 'Transactions' : 'Orders',
      Package,
      Orders,
      d.orders.filter((o) =>
        admin
          ? o.status === 'Quote requested'
          : buyer
            ? [
                'Awaiting payment',
                'Reserved',
                'Quote ready',
                'Paid',
                'Ready for pickup',
                'In transit',
              ].includes(o.status)
            : ['Preparing', 'Pickup scheduled'].includes(o.status),
      ).length,
    ],
    ...(admin
      ? [
          ['disputes', 'Disputes', ShieldAlert, Threads, count(disputes)],
          ['inquiries', 'Inquiries', Mail, Threads, count(inquiries)],
        ]
      : [['messages', 'Messages', MessagesSquare, Threads]]),
    ['profile', 'Profile', UserRound, Profile],
    ...(user.role === 'seller' ? [['add-car', 'Add vehicle', Plus, Editor]] : []),
  ]
  const current = pages.find((p) => p[0] === page)
  if (!current) return <Navigate replace to={base} />
  const [, heading, , Page] = current
  const cta = buyer
    ? ['/marketplace', 'Explore marketplace', ArrowUpRight]
    : admin
      ? ['/admin/listings?review=1', 'Review queue', ChevronsRight]
      : ['/seller/add-car', 'Add vehicle', Plus]
  const Icon = cta[2]
  return (
    <div className="mz mz-app">
      <header>
        <div className="mz-wrap">
          <div className="mz-top">
            <Link to="/" className="mz-logo" aria-label="Mazad Motors home">
              <b>
                MAZAD<i>.</i>
              </b>
              <span>MOTORS</span>
            </Link>
            <span className="mz-role">{user.role}</span>
            <Link className="mz-market" to="/marketplace">
              <Store size={16} /> Marketplace <ArrowUpRight size={14} />
            </Link>
            <Link
              className="mz-user"
              aria-label="Edit profile"
              to={base + '/profile'}
              onClick={() => setMenu(false)}
            >
              <b>
                {user.name
                  .split(' ')
                  .map((x) => x[0])
                  .join('')
                  .slice(0, 2)}
              </b>
              <div>
                {user.name}
                <small>Demo account</small>
              </div>
            </Link>
            <Action
              aria-label="Sign out"
              title="Sign out"
              onClick={() => {
                signOut()
                navigate('/login')
              }}
            >
              <LogOut size={17} />
            </Action>
            <Action
              tone="mz-toggle"
              aria-label="Toggle navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={19} /> : <Menu size={19} />}
            </Action>
          </div>
          <nav className={menu ? 'expanded' : ''} aria-label="Dashboard">
            {pages
              .filter((p) => p[0] !== 'add-car')
              .map(([key, label, Symbol, , n]) => (
                <NavLink key={key} to={base + (key ? '/' + key : '')} end onClick={() => setMenu(false)}>
                  <Symbol size={16} />
                  {label}
                  {n > 0 && <b>{n}</b>}
                </NavLink>
              ))}
            <Link className="mz-toggle" to="/marketplace">
              Marketplace ↗
            </Link>
          </nav>
        </div>
      </header>
      <div className="mz-wrap mz-body">
        <div className="mz-line mz-title">
          <div>
            <h1>
              {page ? heading : home}
              <i>.</i>
            </h1>
            <p>
              {page ? (
                <Link to={base}>← {home}</Link>
              ) : buyer ? (
                'Welcome back, ' + user.name.split(' ')[0] + '.'
              ) : admin ? (
                'Marketplace activity and approvals'
              ) : (
                user.name + ' · Vehicle management'
              )}
            </p>
          </div>
          {page !== 'add-car' && (
            <Action to={cta[0]} tone="primary">
              <Icon size={17} />
              {cta[1]}
            </Action>
          )}
        </div>
        <Page key={page} d={d} page={page} />
        <footer className="mz-line">
          <span>MAZAD MOTORS　 /　 Local demo</span>
          <Link to="/contact">
            Support <ArrowUpRight size={14} style={{ display: 'inline' }} />
          </Link>
        </footer>
      </div>
    </div>
  )
}
