import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext.js'

const links = [
    ['Marketplace', '/marketplace'], ['Live Auctions', '/auctions'],
    ['About', '/about'], ['Contact', '/contact'],
]

export default function Navbar() {
    const { user, signOut } = useAuth()
    const [menuKey, setMenuKey] = useState(null)
    const location = useLocation()
    const navigate = useNavigate()
    const open = menuKey === location.key
    const close = () => setMenuKey(null)
    const dashboard = { buyer: 'My Garage', seller: 'Seller Studio', admin: 'Operations' }

    function exit() {
        close()
        signOut()
        navigate('/', { replace: true })
    }

    return (
        <header className="border-b border-graphite bg-night">
            <nav aria-label="Main navigation" className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center justify-between gap-5 px-5 py-4 lg:px-16">
                <Link to="/" onClick={close} className="flex flex-col" aria-label="Mazad Motors home">
                    <span className="font-heading text-3xl font-bold italic leading-none">MAZAD<span className="text-racing">.</span></span>
                    <span className="text-[10px] tracking-[0.5em]">MOTORS</span>
                </Link>
                <button type="button" aria-controls="nav-links" aria-expanded={open}
                    className="rounded-lg border border-graphite px-4 py-2 lg:hidden"
                    onClick={() => setMenuKey(open ? null : location.key)}>{open ? 'Close' : 'Menu'}</button>
                <div id="nav-links" className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-5 text-sm font-semibold lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center`}>
                    <div className="flex flex-col gap-5 lg:mx-auto lg:flex-row xl:gap-9">
                        {links.map(([text, to]) => (
                            <NavLink key={to} to={to} onClick={close}
                                className={({ isActive }) => isActive ? 'text-racing' : 'hover:text-racing'}>{text}</NavLink>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                        {user ? (
                            <>
                                <Link to={'/' + user.role} onClick={close} className="text-racing">{dashboard[user.role]}</Link>
                                <button onClick={exit} type="button" className="cursor-pointer py-3 hover:text-racing">Sign Out</button>
                            </>
                        ) : <Link className="py-3 text-racing" onClick={close} to="/login">Sign In</Link>}
                        {(!user || user.role === 'seller') && (
                            <Link className="rounded-lg bg-racing px-5 py-3 text-night" onClick={close} to="/seller/add-car">Sell a Car ↗</Link>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    )
}
