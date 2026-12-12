import { useAuth } from '../../context/AuthContext.js'
import { useState } from 'react'
import { Link } from 'react-router'
import Badge from '../ui/Badge.jsx'
import AuctionPanel from './AuctionPanel.jsx'
import bmwInterior from '../../assets/images/bmw-interior.webp'
import bmwRear from '../../assets/images/bmw-rear.webp'
import porscheBrakes from '../../assets/images/porsche-brakes.webp'
import porscheTunnel from '../../assets/images/porsche-tunnel.webp'

const primary = 'flex items-center justify-center rounded-lg bg-racing text-night text-sm font-semibold px-5 py-3.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-racing'
const outline = 'flex items-center justify-center rounded-lg border border-graphite text-white text-sm font-semibold px-5 py-3.5 hover:bg-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-racing'

function galleryFor(car) {
    const title = `${car.make} ${car.model}`
    const images = [{ src: car.image, alt: title + ' exterior' }]

    if (car.make === 'BMW') images.push({ src: bmwInterior, alt: title + ' interior' }, { src: bmwRear, alt: title + ' rear view' })
    if (car.make === 'Porsche') images.push({ src: porscheBrakes, alt: title + ' brake detail' }, { src: porscheTunnel, alt: title + ' driving through a tunnel' })

    return images
}

function CarDetails({ car, backPath }) {
    const { user } = useAuth()
    const [activeImage, setActiveImage] = useState(0)
    const images = galleryFor(car)
    const title = `${car.make} ${car.model}`
    const isAuction = car.type === 'auction'
    const formattedPrice = car.price.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    const info = [
        { label: 'Make', value: car.make },
        { label: 'Model', value: car.model },
        { label: 'Year', value: car.year },
        { label: 'Mileage', value: car.mileage.toLocaleString('en-US') + ' km' },
        { label: 'Location', value: car.location },
        { label: 'Sale type', value: isAuction ? 'Timed auction' : 'Direct sale' },
    ]

    return (
        <section className="max-w-[1440px] mx-auto px-5 lg:px-16 py-8 sm:py-10 space-y-6">
            <Link to={backPath} className="inline-block text-sm text-steel hover:text-racing">
                ← Back to {backPath === '/auctions' ? 'Live Auctions' : 'Marketplace'}
            </Link>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div>
                    <div className="overflow-hidden rounded-xl bg-carbon aspect-[16/9]">
                        <img src={images[activeImage].src} alt={images[activeImage].alt}
                            className="size-full object-cover" />
                    </div>

                    {images.length > 1 && (
                        <div className="grid grid-cols-3 gap-3 mt-4">
                            {images.map((item, index) => (
                                <button key={item.src} type="button" onClick={() => setActiveImage(index)}
                                    aria-label={item.alt} aria-pressed={activeImage === index}
                                    className={`overflow-hidden aspect-[2/1] rounded-lg border-2 outline-offset-4 ${activeImage === index ? 'border-racing' : 'border-transparent hover:border-graphite'}`}>
                                    <img src={item.src} alt={item.alt} className="size-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="mt-8">
                        <h2 className="font-heading font-bold text-2xl mb-4">Vehicle overview</h2>
                        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-graphite rounded-xl overflow-hidden border border-graphite">
                            {info.map((item) => (
                                <div key={item.label} className="bg-carbon p-4">
                                    <dt className="text-xs text-steel">{item.label}</dt>
                                    <dd className="mt-1 font-medium text-sm">{item.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>

                <div className="bg-carbon border border-graphite rounded-xl p-5 sm:p-6 flex flex-col gap-5">
                    <Badge variant={isAuction && car.active ? 'live' : 'sale'}>{isAuction ? (car.active ? 'LIVE AUCTION' : 'AUCTION ENDED') : 'DIRECT SALE'}</Badge>
                    <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
                    <p className="text-steel text-sm">{car.year} / {car.mileage.toLocaleString('en-US')} km / {car.location}</p>
                    {isAuction ? (
                        <AuctionPanel car={car} />
                    ) : (
                        <>
                            <div>
                                <p className="uppercase text-xs tracking-widest text-steel">Asking price</p>
                                <p className="font-heading text-4xl sm:text-5xl font-bold mt-2">{formattedPrice}</p>
                            </div>
                            {!user ? (
                                <>
                                    <Link className={primary} to={`/login?intent=buy&car=${car.id}`}>Sign In to Buy</Link>
                                    <Link className={outline} to={`/login?intent=offer&car=${car.id}`}>Sign In to Make an Offer</Link>
                                </>
                            ) : (
                                <p className="text-sm text-steel">{user.role === 'buyer'
                                    ? 'Signed in as a buyer. Checkout and offers are not connected in this demo.'
                                    : 'Switch to a buyer account to explore purchases.'}</p>
                            )}
                            <div className="pt-4 border-t border-graphite text-sm">
                                <Link to={`/contact?car=${car.id}`} className="text-racing font-semibold hover:underline">Message Seller ↗</Link>
                                <p className="mt-2 text-xs text-steel">Seller messaging is not connected in this demo.</p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    )
}

export default CarDetails
