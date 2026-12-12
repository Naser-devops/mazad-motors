import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, CheckCircle2, ChevronDown, Send, MessagesSquare } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { message, useGarage, uid } from '../../services/garage'
import { Action, Panel } from '../../components/dashboard/Kit'
import interior from '../../assets/images/bmw-interior.webp'

function guestId() {
  try {
    return sessionStorage.getItem('mazad:visitor')
  } catch {
    return null
  }
}
export default function Contact() {
  const { user } = useAuth()
  const db = useGarage()
  const [guest, setGuest] = useState(guestId)
  const [sent, setSent] = useState('')
  const [error, setError] = useState('')
  const [body, setBody] = useState('')
  const own = db.threads.filter(
    (t) => t.kind === 'Inquiry' && (user ? t[user.role] === user.id : guest && t.guest === guest),
  )
  const admin = user?.role === 'admin'
  function send(e) {
    e.preventDefault()
    if (!body.trim()) return setError('Please describe your question.')
    const form = new FormData(e.currentTarget)
    const email = form.get('email').trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid contact email.')
    let sender = user
    if (!user) {
      const id = guest || uid()
      try {
        sessionStorage.setItem('mazad:visitor', id)
      } catch {
        return setError('Allow session storage to follow this inquiry.')
      }
      setGuest(id)
      sender = { id, role: 'guest' }
    }
    const id = uid()
    if (
      message(sender, body, {
        id,
        kind: 'Inquiry',
        subject: form.get('subject'),
        email,
        [sender.role]: sender.id,
      })
    ) {
      setSent(id)
      setError('')
      setBody('')
    }
  }
  return (
    <div className="mz mp-wrap">
      <div className="mp-support">
        <section>
          <span className="mz-kicker">
            <span /> Support / Jordan
          </span>
          <h1>
            Contact us<i>.</i>
          </h1>
          <p>Ask about a listing, a bid or delivery. Include your order reference if you have one.</p>
          <img src={interior} alt="BMW steering wheel and cockpit" />
          <Link to="/about" className="mz-link">
            How MAZAD works <ArrowUpRight size={16} />
          </Link>
        </section>
        <Panel
          name={admin ? 'Operations inbox' : sent ? 'Inquiry received' : 'Send a message'}
          tools={<MessagesSquare color="#ff762d" size={21} />}
        >
          <div className="mz-pad">
            {admin ? (
              <div className="mz-stack">
                <p>Review questions from guests, buyers and sellers.</p>
                <Action tone="primary" to="/admin/inquiries">
                  Open inquiries <ArrowUpRight size={16} />
                </Action>
              </div>
            ) : sent ? (
              <div className="mz-stack" role="status">
                <CheckCircle2 size={34} color="#6be5ae" />
                <h2>Message sent.</h2>
                <p>
                  Reference #{sent.slice(0, 8).toUpperCase()}.{' '}
                  {user ? 'Follow the conversation in Messages.' : 'Check the reply below in this tab.'}
                </p>
                {user && (
                  <Action tone="primary" to={'/' + user.role + '/messages?id=' + sent}>
                    Open conversation
                  </Action>
                )}
                <Action onClick={() => setSent('')}>Ask another question</Action>
              </div>
            ) : (
              <form onSubmit={send} className="mz-stack">
                <label>
                  Contact email
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={100}
                    defaultValue={user?.contact || user?.email || ''}
                    placeholder="driver@example.test"
                  />
                </label>
                <label>
                  Subject
                  <select required name="subject" defaultValue="">
                    <option value="" disabled>
                      Choose a topic
                    </option>
                    {[
                      'Buying a vehicle',
                      'Selling a vehicle',
                      'Auction or bid',
                      'Payment',
                      'Delivery update',
                      'Account help',
                      'Other',
                    ].map((topic) => (
                      <option key={topic}>{topic}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Message
                  <textarea
                    required
                    name="body"
                    value={body}
                    rows={5}
                    maxLength={900}
                    placeholder="How can we help?"
                    onChange={(e) => {
                      setBody(e.target.value)
                      setError('')
                    }}
                  />
                  <small className="mp-count">{body.length} / 900</small>
                </label>
                {error && <p role="alert">{error}</p>}
                <Action type="submit" tone="primary">
                  Send inquiry <Send size={16} />
                </Action>
                <small>
                  Use sample details only. Replies stay in this demo.{' '}
                  {user ? 'Check Messages for updates.' : 'Return here in the same tab to see a reply.'}{' '}
                  No email is sent.
                </small>
              </form>
            )}
          </div>
        </Panel>
      </div>
      {!admin && own.length > 0 && (
        <section className="mp-history">
          <h2>My inquiries</h2>
          {own.map((t) => (
            <details key={t.id} open={sent === t.id}>
              <summary>
                <span>
                  #{t.id.slice(0, 8).toUpperCase()} · {t.subject}
                </span>
                <span>
                  {t.status} <ChevronDown size={16} />
                </span>
              </summary>
              {t.messages.map((m, i) => (
                <div className="mp-answer" key={i}>
                  <small>{m.from === (user?.id || guest) ? 'You' : 'MAZAD Support'}</small>
                  <p>{m.body}</p>
                </div>
              ))}
              {user && (
                <Link className="mz-link" to={'/' + user.role + '/messages?id=' + t.id}>
                  Open conversation ↗
                </Link>
              )}
            </details>
          ))}
        </section>
      )}
    </div>
  )
}
