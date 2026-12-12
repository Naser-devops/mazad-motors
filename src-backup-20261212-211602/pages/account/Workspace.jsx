import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext.js'
import { useAuctions } from '../../context/AuctionContext.js'
import { formatUsd } from '../../utils/auctionEngine.js'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'

const primary = 'inline-block rounded-lg bg-racing px-5 py-3 font-semibold text-night hover:brightness-110'
const shell = 'mx-auto max-w-[1440px] px-5 py-12 lg:px-16'
const label = 'mb-3 text-xs uppercase tracking-[0.18em] text-racing font-semibold'
const heading = 'font-heading text-4xl sm:text-5xl font-bold tracking-tight'

function getDraft(key) {
    try { return JSON.parse(sessionStorage.getItem(key)) } catch { return null }
}

function SellerTools({ editing }) {
    const { user } = useAuth()
    const key = 'mazad:draft:' + user.id
    const [draft, setDraft] = useState(() => getDraft(key) || { make: '', model: '', year: '' })
    const [message, setMessage] = useState('')
    function save(event) {
        event.preventDefault()
        if (!draft.make.trim() || !draft.model.trim() || !/^\d{4}$/.test(draft.year)) {
            setMessage('Enter make, model and a four-digit year.')
            return
        }
        try {
            sessionStorage.setItem(key, JSON.stringify(draft))
            setMessage('Draft saved in this tab. It has not been published.')
        } catch {
            setMessage('Unable to save this draft. Check browser storage.')
        }
    }

    if (!editing) return (
        <div className="mt-7 rounded-xl bg-carbon p-6">
            <h2 className="mb-4 text-xl font-bold">Your listing draft</h2>
            <p className="mb-5 text-steel">{draft.make ? [draft.year, draft.make, draft.model].join(' ') : 'Start with the basic details of your car.'}</p>
            <Link className={primary} to="/seller/add-car">{draft.make ? 'Edit Draft' : 'Add Vehicle'} ↗</Link>
        </div>
    )

    return (
        <form onSubmit={save} className="mt-7 flex max-w-xl flex-col gap-5">
            {['make', 'model', 'year'].map(field => (
                <Input key={field} id={field} label={field[0].toUpperCase() + field.slice(1)}
                    type={field === 'year' ? 'number' : 'text'} value={draft[field]} required
                    onChange={event => {
                        setDraft({ ...draft, [field]: event.target.value })
                        setMessage('')
                    }} />
            ))}
            <Button type="submit">Save Draft</Button>
            {message && <p role="status" className="text-steel">{message}</p>}
            <Link className="text-racing" to="/seller">← Seller Studio</Link>
        </form>
    )
}

function Activity({ admin }) {
    const { auctionCars, lots } = useAuctions()
    const { user } = useAuth()
    const rows = auctionCars.filter(car => admin || lots[car.id].history.some(bid => bid.owner === user.id))
    return (
        <div className="mt-8">
            <h2 className="mb-4 font-heading text-2xl font-bold">{admin ? 'Auction monitor' : 'Recent bids'}</h2>
            {!rows.length && <p className="mb-6 text-steel">Your first bid will appear here.</p>}
            {rows.map(car => {
                const lot = lots[car.id]
                const leading = lot.history[0].owner === user.id
                const status = !car.active ? 'Ended' : admin ? 'Live' : leading ? 'Leading' : 'Outbid'
                return (
                    <Link key={car.id} to={'/auctions?car=' + car.id}
                        className="flex flex-wrap items-center gap-4 border-t border-graphite py-4 hover:text-racing">
                        <img alt="" className="w-24 rounded-lg object-cover sm:w-36" src={car.image} />
                        <div className="min-w-36 flex-1">
                            <h3 className="font-heading text-lg font-bold">{car.make} {car.model}</h3>
                            <p className="text-sm text-steel">{formatUsd(car.price)} · {lot.bidCount} bids</p>
                        </div>
                        <span className="text-sm">{status} ↗</span>
                    </Link>
                )
            })}
            <Link className={primary + ' mt-4'} to="/auctions">Browse Auctions ↗</Link>
        </div>
    )
}

export default function Workspace({ editing = false }) {
    const { user } = useAuth()
    const titles = { buyer: 'My Garage', seller: 'Seller Studio', admin: 'Operations' }
    return (
        <section className={shell}>
            <p className={label}>Demo / {user.role}</p>
            <h1 className={heading}>{editing ? 'Add a vehicle' : titles[user.role]}</h1>
            <p className="mt-4 break-words text-steel">{user.name} · {user.email}</p>
            {user.role === 'seller' ? <SellerTools editing={editing} /> : <Activity admin={user.role === 'admin'} />}
        </section>
    )
}
