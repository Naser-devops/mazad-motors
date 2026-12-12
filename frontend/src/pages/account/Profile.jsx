import { useState } from 'react'
import { Check, MapPin, ArrowUpRight, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Action, Panel } from '../../components/dashboard/Kit'
import car from '../../assets/images/porsche-tunnel.webp'

export default function Profile({ d }) {
  const { user, updateProfile } = useAuth()
  const initial = { name: user.name, contact: user.contact, city: user.city }
  const [form, setForm] = useState(initial)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const dirty = Object.keys(form).some((key) => form[key] !== initial[key])
  function bind(key) {
    return {
      name: key,
      value: form[key],
      onChange: (e) => {
        setForm({ ...form, [key]: e.target.value })
        setSaved(false)
        setError('')
      },
    }
  }
  function submit(e) {
    e.preventDefault()
    try {
      const changed = updateProfile(form)
      setForm({ name: changed.name, contact: changed.contact, city: changed.city })
      setSaved(true)
      setError('')
    } catch (problem) {
      setError(problem.message)
    }
  }
  return (
    <section className="mp-profile">
      <aside className="mz-panel">
        <img src={car} alt="" />
        <div className="mz-pad mz-stack">
          <b className="mp-initials">
            {user.name
              .split(/\s+/)
              .map((x) => x[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)}
          </b>
          <div>
            <span className="mz-kicker">{user.role}</span>
            <h2 dir="auto">{user.name}</h2>
            <p className="mp-city">
              <MapPin size={15} />
              {user.city || 'City not set'}
            </p>
          </div>
          <div className="mp-identity">
            <small>Sign-in email</small>
            {user.email}
          </div>
          <Action to={d.admin ? '/admin/inquiries' : d.buyer ? '/buyer/orders' : '/seller/listings'}>
            {d.admin ? 'Support inbox' : d.buyer ? 'My purchases' : 'My listings'}
            <ArrowUpRight size={16} />
          </Action>
        </div>
      </aside>
      <Panel name="Profile settings" tools={<UserRound size={20} color="#ff762d" />}>
        <form onSubmit={submit} className="mz-pad mz-stack" onChange={() => setSaved(false)}>
          <label>
            {user.role === 'seller' ? 'Seller or dealership name' : 'Display name'}
            <input dir="auto" required maxLength="60" {...bind('name')} />
          </label>
          <label>
            Contact email
            <input required type="email" maxLength="100" {...bind('contact')} />
            <small>Used for support inquiries. Your sign-in email stays the same.</small>
          </label>
          <label>
            City
            <input
              dir="auto"
              placeholder="Choose or enter a city"
              list="mp-cities"
              required
              maxLength="40"
              {...bind('city')}
            />
            <datalist id="mp-cities">
              {['Amman', 'Irbid', 'Aqaba', 'Zarqa', 'Madaba', 'Salt', 'Jerash', 'Karak'].map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
            <small>
              {d.buyer
                ? 'Pre-fills your next delivery request.'
                : d.admin
                  ? 'Displayed on your account.'
                  : 'Pre-fills the location for new listings.'}
            </small>
          </label>
          {error && <p role="alert">{error}</p>}
          {saved && (
            <div className="mp-success" role="status">
              <Check size={16} />
              Changes saved
            </div>
          )}
          <div className="mz-actions">
            <Action type="submit" tone="primary" disabled={!dirty}>
              Save changes
            </Action>
            <Action
              disabled={!dirty}
              onClick={() => {
                setForm(initial)
                setSaved(false)
                setError('')
              }}
            >
              Discard changes
            </Action>
          </div>
          <small>Local demo · Use sample details only.</small>
        </form>
      </Panel>
    </section>
  )
}
