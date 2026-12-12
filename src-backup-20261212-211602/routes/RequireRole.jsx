import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.js'

// This guard controls navigation in the demo. Production APIs must also check permissions.
export default function RequireRole({ role }) {
    const { user } = useAuth()
    const { pathname } = useLocation()
    if (!user) return <Navigate to={'/login?next=' + encodeURIComponent(pathname)} replace />
    if (user.role !== role) return <Navigate to="/forbidden" replace />
    return <Outlet />
}
