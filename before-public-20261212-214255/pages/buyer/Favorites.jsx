import { Action, Status, Empty } from '../../components/dashboard/Kit'
import { watch, details, title } from '../../services/garage'
import { formatUsd } from '../../utils/auctionEngine'
import { Heart } from 'lucide-react'
export default function Favorites({ d }) {
  return d.favorites.length ? (
    <div className="mz-grid">
      {d.favorites.map((c) => (
        <article key={c.id} className="mz-panel">
          <img className="mz-cover" alt={title(c)} src={c.image} />
          <div className="mz-pad mz-stack">
            <h2>{title(c)}</h2>
            <div className="mz-line">
              {formatUsd(c.price)}
              <Status>{d.status(c)}</Status>
            </div>
            <div className="mz-actions">
              <Action tone="primary" to={details(c)}>
                View vehicle ↗
              </Action>
              <Action aria-label={'Remove ' + title(c)} onClick={() => watch(d.user, c)}>
                <Heart size={17} fill="currentColor" />
              </Action>
            </div>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <Empty>Save vehicles from the marketplace to see them here.</Empty>
  )
}
