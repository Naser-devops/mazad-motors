import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import tunnel from '../../assets/images/porsche-tunnel.webp'
export default function RouteNotice({ restricted = false }) {
  const { user, signOut } = useAuth()
  return (
    <section className="mz mp-wrap">
      <div className="mp-notice">
        <img src={tunnel} alt="" />
        <div>
          <span className="mz-kicker">MAZAD / {restricted ? '403' : '404'}</span>
          <h1>{restricted ? 'Access restricted' : 'Page not found'}</h1>
          <p>
            {restricted
              ? 'This page belongs to a different account role.'
              : 'Check the address or explore the latest listings.'}
          </p>
          <div className="mz-actions">
            <Link className="mz-btn primary" to={user ? '/' + user.role : '/'}>
              {user ? 'My dashboard' : 'Back to home'}
              <ArrowRight size={16} />
            </Link>
            {restricted && user ? (
              <Link className="mz-btn" to="/login" onClick={signOut}>
                Switch account
              </Link>
            ) : (
              <Link className="mz-btn" to="/marketplace">
                Marketplace
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
