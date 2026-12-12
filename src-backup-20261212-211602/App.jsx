import { BrowserRouter, Link, Routes, Route } from 'react-router'
import MainLayout from './layouts/MainLayout.jsx'
import Home from './pages/public/Home.jsx'
import Marketplace from './pages/public/Marketplace.jsx'
import AuthProvider from './context/AuthProvider.jsx'
import RequireRole from './routes/RequireRole.jsx'
import Access from './pages/auth/Access.jsx'
import Workspace from './pages/account/Workspace.jsx'

function Message({ title, children }) {
    return (
        <section className="mx-auto max-w-3xl px-5 py-24 text-center">
            <h1 className="font-heading text-4xl font-bold">{title}</h1>
            <p className="my-5 text-steel">{children}</p>
            <Link className="font-semibold text-racing" to="/">← Back to Home</Link>
        </section>
    )
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route element={<MainLayout />}>
                        <Route index element={<Home />} />
                        <Route path="marketplace" element={<Marketplace key="marketplace" />} />
                        <Route path="auctions" element={<Marketplace key="auctions" auctionOnly />} />
                        <Route path="login" element={<Access key="login" />} />
                        <Route path="register" element={<Access key="register" register />} />

                        <Route element={<RequireRole role="buyer" />}>
                            <Route path="buyer" element={<Workspace />} />
                        </Route>
                        <Route element={<RequireRole role="seller" />}>
                            <Route path="seller" element={<Workspace key="studio" />} />
                            <Route path="seller/add-car" element={<Workspace key="draft" editing />} />
                        </Route>
                        <Route element={<RequireRole role="admin" />}>
                            <Route path="admin" element={<Workspace />} />
                        </Route>

                        <Route path="forbidden" element={<Message title="Access restricted">Your account does not have access to this area. Sign out to try another role.</Message>} />
                        <Route path="about" element={<Message title="About Mazad">Discover performance vehicles, explore direct listings and follow timed auctions in Jordan.</Message>} />
                        <Route path="contact" element={<Message title="Contact Us">Messaging is not connected in this demo.</Message>} />
                        <Route path="*" element={<Message title="Page not found">Check the address and try again.</Message>} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}
