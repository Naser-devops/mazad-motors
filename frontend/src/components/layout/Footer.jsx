import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router'

const links = [
  { label: 'Marketplace', path: '/marketplace' },
  { label: 'Live Auctions', path: '/auctions' },
  { label: 'Sell a Car', path: '/seller/add-car' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

function Footer() {
  const { user } = useAuth()
  const entries = links.filter(
    (link) => !user || user.role === 'seller' || link.path !== '/seller/add-car',
  )
  if (user) entries.push({ label: 'Profile', path: '/' + user.role + '/profile' })
  return (
    <footer className="bg-carbon border-t border-graphite">
      <div className="max-w-[1440px] mx-auto px-5 lg:px-16 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <Link to="/" className="flex w-fit flex-col" aria-label="Mazad Motors home">
            <span className="font-heading text-3xl font-bold italic leading-none">
              MAZAD<span className="text-racing">.</span>
            </span>
            <span className="text-[10px] tracking-[0.5em]">MOTORS</span>
          </Link>
          <nav
            aria-label="Footer navigation"
            className="flex flex-col sm:flex-row sm:flex-wrap gap-5 lg:gap-8"
          >
            {entries.map((link) => (
              <Link key={link.path} to={link.path} className="text-sm font-medium hover:text-racing">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-8 border-t border-graphite pt-6 text-xs text-steel">
          © {new Date().getFullYear()} Mazad Motors / Amman, Jordan
        </p>
      </div>
    </footer>
  )
}

export default Footer
