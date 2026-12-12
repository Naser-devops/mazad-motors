import { useState } from 'react'
import { Link, NavLink } from 'react-router'

const navLinks = [
    { name: "Marketplace", path: "/marketplace" },
    { name: "Live Auctions", path: "/auctions" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" }
]

function Navbar() {

    const [isOpen, setIsOpen] = useState(false)

    return (
        <header className="bg-night border-b border-graphite">

            <div className="max-w-[1440px] mx-auto px-5 lg:px-16">

                <nav className="h-22 flex items-center justify-between gap-6">

                    <Link to="/" className="flex flex-col">
                        <span className="font-heading text-3xl font-bold italic leading-none">
                            MAZAD<span className="text-racing">.</span>
                        </span>

                        <span className="text-[10px] tracking-[0.5em]">
                            MOTORS
                        </span>
                    </Link>

                    <div className="hidden lg:flex items-center gap-8">

                        {navLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                className={({ isActive }) =>
                                    `text-sm font-medium transition-colors hover:text-racing
                                    ${isActive ? "text-racing" : "text-white"}`
                                }
                            >
                                {link.name}
                            </NavLink>
                        ))}

                    </div>

                    <div className="hidden lg:flex items-center gap-6">

                        <Link
                            to="/login"
                            className="text-sm font-semibold text-racing"
                        >
                            Sign In
                        </Link>

                        <Link
                            to="/seller/add-car"
                            className="bg-racing text-night px-5 py-3 rounded-lg font-semibold"
                        >
                            Sell a Car ↗
                        </Link>

                    </div>

                    <button
                        type="button"
                        className="lg:hidden border border-graphite px-4 py-2 rounded-lg"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-expanded={isOpen}
                    >
                        {isOpen ? "Close" : "Menu"}
                    </button>

                </nav>

                {isOpen && (
                    <div className="lg:hidden flex flex-col gap-6 pb-6">

                        {navLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                            >
                                {link.name}
                            </NavLink>
                        ))}

                        <Link to="/login" onClick={() => setIsOpen(false)}>
                            Sign In
                        </Link>

                        <Link
                            to="/seller/add-car"
                            className="text-racing"
                            onClick={() => setIsOpen(false)}
                        >
                            Sell a Car
                        </Link>

                    </div>
                )}

            </div>

        </header>
    )
}

export default Navbar