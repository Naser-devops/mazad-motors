import { BrowserRouter, Routes, Route } from 'react-router'
import Marketplace from './pages/public/Marketplace.jsx'
import MainLayout from './layouts/MainLayout.jsx'
import Home from './pages/public/Home.jsx'

function Placeholder({ title }) {
    return (
        <section className="min-h-[70vh] flex items-center justify-center">
            <h1 className="font-heading text-4xl font-bold">
                {title}
            </h1>
        </section>
    )
}

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route element={<MainLayout />}>

                    <Route index element={<Home />} />

                    <Route
                        path="marketplace"
                        element={<Marketplace key="marketplace" />}
                    />

                    <Route
                        path="auctions"
                        element={<Marketplace key="auctions" auctionOnly />}
                    />

                    <Route
                        path="about"
                        element={<Placeholder title="About Us" />}
                    />

                    <Route
                        path="contact"
                        element={<Placeholder title="Contact Us" />}
                    />

                    <Route
                        path="login"
                        element={<Placeholder title="Sign In" />}
                    />

                    <Route
                        path="seller/add-car"
                        element={<Placeholder title="Sell a Car" />}
                    />

                    <Route
                        path="*"
                        element={<Placeholder title="Page Not Found" />}
                    />

                </Route>

            </Routes>

        </BrowserRouter>
    )
}

export default App