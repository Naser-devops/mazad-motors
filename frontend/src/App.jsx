import { lazy, Suspense } from 'react'
import RouteNotice from './pages/public/RouteNotice.jsx'
import { BrowserRouter, Routes, Route } from 'react-router'

import MainLayout from './layouts/MainLayout.jsx'
import Home from './pages/public/Home.jsx'
import Marketplace from './pages/public/Marketplace.jsx'
import AuthProvider from './context/AuthProvider.jsx'
import RequireRole from './routes/RequireRole.jsx'
import Access from './pages/auth/Access.jsx'
import Workspace from './pages/account/Workspace.jsx'
import './styles/public.css'

const About = lazy(() => import('./pages/public/About.jsx'))
const Contact = lazy(() => import('./pages/account/Contact.jsx'))
const Checkout = lazy(() => import('./pages/buyer/Checkout.jsx'))
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense
          fallback={
            <p className="p-10 text-center" role="status">
              Loading…
            </p>
          }
        >
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="marketplace" element={<Marketplace key="marketplace" />} />
              <Route path="auctions" element={<Marketplace key="auctions" auctionOnly />} />
              <Route path="login" element={<Access key="login" />} />
              <Route path="register" element={<Access key="register" register />} />

              <Route element={<RequireRole role="buyer" />}>
                <Route path="checkout" element={<Checkout />} />
                <Route path="buyer/*" element={<Workspace />} />
              </Route>
              <Route element={<RequireRole role="seller" />}>
                <Route path="seller/*" element={<Workspace key="studio" />} />
              </Route>
              <Route element={<RequireRole role="admin" />}>
                <Route path="admin/*" element={<Workspace />} />
              </Route>

              <Route path="forbidden" element={<RouteNotice restricted />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="*" element={<RouteNotice />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}
