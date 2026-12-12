import { Outlet } from 'react-router'
import Navbar from '../components/layout/Navbar.jsx'

function MainLayout() {
    return (
        <div className="min-h-screen bg-night">

            <Navbar />

            <main>
                <Outlet />
            </main>

        </div>
    )
}

export default MainLayout