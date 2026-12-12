import { useGarage } from '../services/garage.js'
import { useAuth } from '../context/AuthContext.js'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import { AuctionProvider } from '../context/AuctionProvider.jsx'

function MainLayout() {
  const { user } = useAuth()
  const { pathname } = useLocation()

  const dashboard = /^\/(buyer|seller|admin)(\/|$)/.test(pathname)
  const { listings } = useGarage()
  const auctionIds = listings
    .filter((car) => car.status === 'Published' && car.type === 'auction')
    .map((car) => car.id)
    .join(',')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <AuctionProvider key={(user?.id ?? 'guest') + auctionIds}>
      <div className="min-h-screen bg-night flex flex-col">
        {!dashboard && <Navbar />}
        <main className="flex-1">
          <Outlet />
        </main>
        {!dashboard && <Footer />}
      </div>
    </AuctionProvider>
  )
}

export default MainLayout
