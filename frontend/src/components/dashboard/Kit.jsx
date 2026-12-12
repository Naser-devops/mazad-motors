import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Search, X, ArrowUpRight, Inbox } from 'lucide-react'
import { title } from '../../services/garage'
import '../../styles/workspace.css'

export function Action({ to, children, tone = '', ...rest }) {
  const cls = 'mz-btn ' + tone
  return to ? (
    <Link className={cls} to={to} {...rest}>
      {children}
    </Link>
  ) : (
    <button className={cls} type="button" {...rest}>
      {children}
    </button>
  )
}
export function Status({ children }) {
  const color = [
    'Live',
    'Published',
    'Leading',
    'Won',
    'Delivered',
    'Active',
    'Accepted',
    'Resolved',
  ].includes(children)
    ? 'green'
    : ['Hidden', 'Outbid', 'Rejected', 'Suspended', 'Declined', 'Lost', 'Closed'].includes(children)
      ? 'red'
      : ['Pending', 'Open', 'Countered', 'In transit', 'Preparing'].includes(children)
        ? 'yellow'
        : ''
  return <span className={'mz-status ' + color}>{children}</span>
}
export function Panel({ name, to, children, tools }) {
  return (
    <section className="mz-panel">
      {name && (
        <div className="mz-line mz-head">
          <h2>{name}</h2>
          {to ? (
            <Link className="mz-link" to={to}>
              View all <ArrowUpRight size={15} />
            </Link>
          ) : (
            tools
          )}
        </div>
      )}
      {children}
    </section>
  )
}
export function Empty({ children }) {
  return (
    <div className="mz-empty">
      <Inbox size={28} />
      {children || 'Nothing here yet.'}
    </div>
  )
}
export function Row({ car, name, info, detail, status, children, icon }) {
  return (
    <div className="mz-row">
      <div className="mz-entity">
        {car?.image ? <img src={car.image} alt="" /> : icon}
        <div>
          <strong>{name || title(car)}</strong>
          <small>{info}</small>
        </div>
      </div>
      {detail && <div className="mz-detail">{detail}</div>}
      {status && <Status>{status}</Status>}
      {children && <div className="mz-actions">{children}</div>}
    </div>
  )
}
export function List({ items, render, searchBy, empty, filters }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const rows = items.filter(
    (i) =>
      (!filter || filters[filter](i)) && searchBy(i).toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <Panel>
      <div className="mz-tools">
        <label>
          <Search size={17} />
          <input
            aria-label="Search records"
            placeholder="Search records"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {filters && (
          <select aria-label="Filter records" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {Object.keys(filters).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
        <small>
          {rows.length} of {items.length}
        </small>
      </div>
      {rows.length ? (
        rows.map(render)
      ) : (
        <Empty>{items.length ? 'No matches. Try a different search or filter.' : empty}</Empty>
      )}
    </Panel>
  )
}
export function Modal({ name, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog className="mz mz-dialog" aria-label={name} ref={ref} onCancel={close}>
      <div className="mz-line">
        <h2>{name}</h2>
        <Action aria-label="Close" onClick={close}>
          <X size={18} />
        </Action>
      </div>
      {children}
    </dialog>
  )
}
export function Confirm({ label, tone, question, onConfirm }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Action tone={tone} onClick={() => setOpen(true)}>
        {label}
      </Action>
      {open && (
        <Modal name={label} close={() => setOpen(false)}>
          <p>{question}</p>
          <div className="mz-actions">
            <Action onClick={() => setOpen(false)}>Cancel</Action>
            <Action
              tone="primary"
              onClick={() => {
                setOpen(false)
                onConfirm()
              }}
            >
              Confirm
            </Action>
          </div>
        </Modal>
      )}
    </>
  )
}
