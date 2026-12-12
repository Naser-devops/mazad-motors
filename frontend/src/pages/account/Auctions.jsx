import { Action, Row, List, Confirm } from '../../components/dashboard/Kit'
import { title, details } from '../../services/garage'
import { reserveMet, formatUsd as usd } from '../../utils/auctionEngine'
export default function Auctions({ d }) {
  const { auctions, market, buyer, admin, standing, user, status } = d
  return (
    <List
      items={auctions}
      searchBy={(c) => title(c) + ' ' + standing(c)}
      empty={buyer ? 'Place a bid in a live auction to track it here.' : 'No auctions yet.'}
      filters={{ Live: (c) => c.active, Ended: (c) => !c.active }}
      render={(c) => {
        const lot = market.lots[c.id],
          mine = lot.history.find((b) => b.owner === user.id)
        const sold = ['Reserved', 'Sold'].includes(status(c))
        return (
          <Row
            key={c.id}
            car={c}
            info={
              lot.bidCount +
              (lot.bidCount === 1 ? ' bid · ' : ' bids · ') +
              (c.active ? c.timeLeft : reserveMet(lot) ? 'Reserve met' : 'No sale')
            }
            status={standing(c)}
            detail={
              <>
                {usd(c.price)}
                <small>{buyer ? 'Yours ' + usd(mine.amount) : 'Reserve ' + usd(lot.reservePrice)}</small>
              </>
            }
          >
            {admin &&
              !sold &&
              (c.active ? (
                <Confirm
                  label="End auction"
                  question="End bidding now? The current leader wins if the reserve is met."
                  onConfirm={() => market.endDemo(c.id)}
                />
              ) : (
                !(lot.history[0]?.owner && reserveMet(lot)) && (
                  <Confirm
                    label="Restart"
                    question="Reset this demo lot and its bid history?"
                    onConfirm={() => market.restartDemo(c.id)}
                  />
                )
              ))}
            <Action to={sold ? '/' + user.role + '/orders' : details(c)}>
              {sold ? 'Order' : buyer && standing(c) === 'Won' ? 'Claim win' : 'View auction'} ↗
            </Action>
          </Row>
        )
      }}
    />
  )
}
