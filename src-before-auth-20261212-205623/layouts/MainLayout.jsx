import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import { AuctionProvider } from '../context/AuctionProvider.jsx'

function MainLayout() {
    const { pathname } = useLocation()

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [pathname])

    return (
        <AuctionProvider>
            <div className="min-h-screen bg-night flex flex-col">
                <Navbar />
                <main className="flex-1">
                    <Outlet />
                </main>
                <Footer />
            </div>
        </AuctionProvider>
    )
}

export default MainLayout
