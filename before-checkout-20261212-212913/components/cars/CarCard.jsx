import { Link } from 'react-router'
import Badge from '../ui/Badge.jsx'

const usd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
})

function CarCard({ car }) {
    const { id, make, model, year, mileage, location, price, type, timeLeft, image } = car
    const isAuction = type === 'auction'
    const isLive = isAuction && car.active !== false
    const title = `${make} ${model}`
    const target = isAuction ? '/auctions' : '/marketplace'

    return (
        <Link
            to={`${target}?car=${id}`}
            aria-label={`View ${title}, ${isAuction ? 'highest bid' : 'asking price'} ${usd.format(price)}`}
            className="group block overflow-hidden rounded-xl border border-graphite bg-carbon motion-safe:transition-colors hover:border-racing/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-racing"
        >
            <div className="relative aspect-[2/1] overflow-hidden">
                <img
                    src={image}
                    alt={title}
                    width="620"
                    height="310"
                    loading="lazy"
                    className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                    <Badge variant={isLive ? 'live' : 'sale'}>
                        {isLive ? `LIVE · ${timeLeft}` : isAuction ? 'ENDED' : 'FOR SALE'}
                    </Badge>
                </div>
            </div>
            <div className="p-5">
                <h3 className="font-heading text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm text-steel">
                    {year} / {mileage.toLocaleString('en-US')} km / {location}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-graphite pt-4">
                    <span className="text-sm text-steel">
                        {isAuction ? 'Highest bid' : 'Asking price'}
                    </span>
                    <strong className="font-heading text-xl">{usd.format(price)}</strong>
                </div>
            </div>
        </Link>
    )
}

export default CarCard
