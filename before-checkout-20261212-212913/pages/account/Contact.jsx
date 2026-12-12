import { useNavigate, Link } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { message } from '../../services/garage'
import { Action, Panel } from '../../components/dashboard/Kit'
export default function Contact() {
  const { user } = useAuth(),
    navigate = useNavigate()
  function send(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (
      message(user, f.get('body'), {
        kind: 'Inquiry',
        subject: f.get('subject').trim(),
        [user.role]: user.id,
      })
    )
      navigate('/' + user.role + '/messages')
  }
  return (
    <div className="mz mz-contact">
      <Panel name="Contact MAZAD">
        <div className="mz-pad">
          {!user ? (
            <Link className="mz-link" to="/login">
              Sign in to contact support ↗
            </Link>
          ) : user.role === 'admin' ? (
            <Link to="/admin/inquiries">Open inquiries ↗</Link>
          ) : (
            <form onSubmit={send} className="mz-stack">
              <label>
                Subject
                <input name="subject" maxLength="80" required pattern=".*\S.*" />
              </label>
              <label>
                How can we help?
                <textarea name="body" required maxLength="900" />
              </label>
              <small>This local demo sends your question to the admin inbox.</small>
              <Action type="submit" tone="primary">
                Send inquiry
              </Action>
            </form>
          )}
        </div>
      </Panel>
    </div>
  )
}
