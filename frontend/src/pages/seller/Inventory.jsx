import ListingGallery from '../../components/cars/ListingGallery.jsx'
import { useSearchParams } from 'react-router'
import { List, Row, Modal, Action, Status, Confirm } from '../../components/dashboard/Kit'
import { save, title, replace, details, toggle, openOffer } from '../../services/garage'
import { formatUsd as usd } from '../../utils/auctionEngine'
export default function Inventory({ d }) {
  const [params, setParams] = useSearchParams()
  const { db, admin, status, name, vehicles } = d
  const review = params.has('review')
  const items = vehicles
    .filter((c) => !admin || c.status !== 'Draft')
    .filter((c) => !review || c.status === 'Pending')
  const car = items.find((c) => c.id === params.get('id'))
  function close() {
    setParams(review ? { review: '1' } : {})
  }
  function decide(approved, reason = '') {
    if (!admin || car.status !== 'Pending') return
    const item = db.listings.find((c) => c.id === car.id)
    if (
      save({
        listings: replace(db.listings, {
          ...item,
          status: approved ? 'Published' : 'Rejected',
          reason,
          publishedAt: approved ? Date.now() : null,
        }),
      })
    )
      close()
  }
  function hide() {
    const changes = { hidden: toggle(db.hidden, car.id) }
    if (status(car) !== 'Hidden')
      changes.offers = db.offers.map((o) =>
        o.car === car.id && openOffer(o) ? { ...o, status: 'Closed' } : o,
      )
    if (save(changes)) close()
  }
  return (
    <>
      {review && (
        <div className="mz-line mz-banner">
          Pending submissions <Action onClick={() => setParams({})}>All listings</Action>
        </div>
      )}
      <List
        key={String(review)}
        items={items}
        searchBy={(c) => title(c) + ' ' + name(c.seller) + ' ' + status(c)}
        filters={
          review
            ? null
            : Object.fromEntries(
                [...new Set(items.map(status))].map((key) => [key, (c) => status(c) === key]),
              )
        }
        empty={
          review
            ? 'Queue cleared. No submissions awaiting review.'
            : 'Add your first vehicle to get started.'
        }
        render={(c) => (
          <Row
            key={c.id}
            car={c}
            info={[c.year || 'Draft', c.location, name(c.seller)].join(' · ')}
            detail={c.price ? usd(c.price) : '—'}
            status={status(c)}
          >
            <Action onClick={() => setParams({ ...(review && { review: '1' }), id: c.id })}>
              {admin && c.status === 'Pending' ? 'Review' : 'Manage'}
            </Action>
          </Row>
        )}
      />
      {car && (
        <Modal name={title(car)} close={close}>
          {car.image && <ListingGallery car={car} />}
          <div className="mz-line">
            <b>
              {car.price ? usd(car.price) : 'Unpriced'} ·{' '}
              {car.type === 'sale' ? 'Direct sale' : 'Auction'}
            </b>
            <Status>{status(car)}</Status>
          </div>
          {['Reserved', 'Sold'].includes(status(car)) && (
            <Action to={'/' + d.user.role + '/orders'}>View orders</Action>
          )}
          <p>
            {name(car.seller)} · {car.year} · {car.mileage} km · {car.location}
          </p>
          {car.type === 'auction' && (
            <p>
              Reserve {usd(car.reserve || d.market.lots[car.id]?.reservePrice || 0)} · {car.timeLeft}
            </p>
          )}
          {car.description && <p>{car.description}</p>}
          {car.reason && <p role="alert">Review notes · {car.reason}</p>}
          {admin && car.status === 'Pending' && (
            <>
              <Action tone="primary" onClick={() => decide(true)}>
                Approve & publish
              </Action>
              <form
                className="mz-stack"
                onSubmit={(e) => {
                  e.preventDefault()
                  const reason = e.currentTarget.reason.value.trim()
                  if (reason) decide(false, reason)
                }}
              >
                <label>
                  Reason for rejection
                  <textarea required name="reason" maxLength="500" />
                </label>
                <Action type="submit">Reject listing</Action>
              </form>
            </>
          )}
          {!admin && ['Draft', 'Rejected'].includes(car.status) && (
            <>
              <Action tone="primary" to={'/seller/add-car?id=' + car.id}>
                Edit listing
              </Action>
              <Confirm
                label="Delete listing"
                question="Delete this unpublished listing?"
                onConfirm={() => {
                  if (save({ listings: db.listings.filter((c) => c.id !== car.id) })) close()
                }}
              />
            </>
          )}
          {!admin && car.status === 'Pending' && (
            <Action
              onClick={() => {
                if (
                  save({
                    listings: db.listings.map((c) => (c.id === car.id ? { ...c, status: 'Draft' } : c)),
                  })
                )
                  close()
              }}
            >
              Return to draft
            </Action>
          )}
          {['Published', 'Live', 'Ended'].includes(status(car)) && (
            <Action to={details(car)}>View in marketplace ↗</Action>
          )}
          {car.type === 'sale' && ['Published', 'Hidden'].includes(status(car)) && (
            <Confirm
              label={status(car) === 'Hidden' ? 'Republish' : 'Hide listing'}
              question={
                status(car) === 'Hidden'
                  ? 'Return this vehicle to the marketplace?'
                  : 'Hide this listing and close any open offers?'
              }
              onConfirm={hide}
            />
          )}
        </Modal>
      )}
    </>
  )
}
