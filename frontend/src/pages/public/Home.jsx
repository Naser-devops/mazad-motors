import { useAuth } from '../../context/AuthContext'
import { useRef } from 'react'
import { Link } from 'react-router'
import heroImage from '../../assets/images/porsche-hero.png'
import brakeImage from '../../assets/images/porsche-brakes.webp'
import tunnelImage from '../../assets/images/porsche-tunnel.webp'
import CarCard from '../../components/cars/CarCard.jsx'
import { useAuctions } from '../../context/AuctionContext.js'
import { useHomeMotion } from '../../hooks/useHomeMotion.js'

const container = 'max-w-[1440px] w-full mx-auto px-5 lg:px-16'
const primaryLink =
  'inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-racing px-5 py-3.5 text-sm font-semibold text-night hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-racing'
const outlineLink =
  'inline-flex w-fit items-center justify-center gap-2 rounded-lg border border-graphite bg-night/40 px-5 py-3.5 text-sm font-semibold text-white hover:bg-carbon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-racing'
const eyebrow = 'text-racing text-xs font-semibold tracking-[0.2em] uppercase'

function HeroSection({ porsche }) {
  return (
    <section className="relative isolate lg:min-h-[724px] overflow-hidden bg-night flex flex-col lg:flex-row lg:items-center">
      <div className="relative order-2 w-full h-[280px] sm:h-[350px] lg:absolute lg:inset-y-0 lg:right-0 lg:left-auto lg:w-[82%] lg:h-full lg:-z-10">
        <img
          src={heroImage}
          alt="Black Porsche 911 GT3 RS in an orange-lit studio"
          className="w-full h-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-linear-to-b from-night via-transparent to-night/30 lg:bg-linear-to-r lg:from-night lg:via-night/40 lg:to-transparent" />
      </div>
      <div className={`${container} order-1 pt-12 pb-6 lg:py-0`}>
        <div data-hero-copy>
          <p className={eyebrow}>01 / Discover. Bid. Drive.</p>
          <h1 className="mt-6 font-heading text-[clamp(2.9rem,8vw,5.75rem)] font-bold leading-[0.95] tracking-tight">
            BUILT FOR
            <br />
            THE DRIVEN.
          </h1>
          <p className="mt-6 text-steel text-base lg:text-lg max-w-md leading-relaxed">
            Find your next performance car. Buy it directly or bid live against other drivers.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-8">
            <Link to="/marketplace" className={primaryLink}>
              <span className="sm:hidden">Find a Car</span>
              <span className="hidden sm:inline">Explore Marketplace</span>
            </Link>
            <Link to="/auctions" className={outlineLink}>
              Live Auctions ↗
            </Link>
          </div>
        </div>
      </div>
      <div className="order-3 w-full py-5 lg:py-0 lg:absolute lg:inset-x-0 lg:bottom-7">
        <div className={`${container} flex items-center justify-between gap-4 text-xs sm:text-sm`}>
          <span className="text-steel font-semibold tracking-widest">01 — 06</span>
          <Link
            to={porsche ? '/auctions?car=porsche-911-gt3-rs' : '/auctions'}
            className="font-semibold hover:text-racing"
          >
            {porsche ? 'Porsche 911 GT3 RS ↗' : 'Browse auctions ↗'}
          </Link>
        </div>
      </div>
    </section>
  )
}

function PrecisionSection({ porsche }) {
  const specs = [
    { label: 'POWER', value: '518 hp' },
    { label: '0–100 KM/H', value: '3.2 s' },
    { label: 'TOP SPEED', value: '296 km/h' },
  ]

  return (
    <section data-scene className="bg-carbon">
      <div className={`${container} grid lg:grid-cols-2 items-center gap-8 lg:gap-12 py-14 lg:py-16`}>
        <img
          src={brakeImage}
          alt="Close-up of Porsche carbon ceramic brake and orange caliper"
          loading="lazy"
          className="w-full aspect-[16/9] object-cover rounded-xl"
        />
        <div data-reveal>
          <p className={eyebrow}>02 / Precision</p>
          <h2 className="mt-4 font-heading text-4xl lg:text-[54px] leading-tight font-bold tracking-tight">
            Every detail counts.
          </h2>
          <p className="mt-4 text-steel font-semibold">2024 Porsche 911 GT3 RS</p>
          <dl className="grid grid-cols-3 gap-2 border-t border-graphite mt-5 pt-5">
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-[10px] font-semibold tracking-wide text-steel">{spec.label}</dt>
                <dd className="font-heading font-bold text-xl sm:text-2xl lg:text-3xl mt-1">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
          <Link
            className={`${primaryLink} mt-6`}
            to={porsche ? '/auctions?car=porsche-911-gt3-rs' : '/auctions'}
          >
            {porsche ? (porsche.active ? 'Enter Auction ↗' : 'Auction result ↗') : 'Browse auctions ↗'}
          </Link>
        </div>
      </div>
    </section>
  )
}

function AccelerationSection() {
  return (
    <section
      data-scene
      className="relative isolate bg-night min-h-[360px] lg:min-h-[520px] overflow-hidden flex items-center"
    >
      <img
        src={tunnelImage}
        alt="Porsche driving through an orange-lit tunnel"
        loading="lazy"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-night via-night/55 to-transparent" />
      <div className={`${container} py-14`} data-reveal>
        <p className={eyebrow}>03 / Acceleration</p>
        <h2 className="mt-5 font-heading text-5xl lg:text-[76px] leading-none font-bold tracking-tight">
          THE CHASE
          <br />
          STARTS HERE.
        </h2>
        <Link to="/auctions" className={`${primaryLink} mt-7`}>
          See Live Lots
        </Link>
      </div>
    </section>
  )
}

function InventorySection({ label, title, cars, link, action }) {
  return (
    <section data-scene className={`${container} py-14 lg:py-16`}>
      <div className="flex items-end justify-between gap-4 mb-7">
        <div data-reveal>
          <p className={eyebrow}>{label}</p>
          <h2 className="font-heading text-3xl lg:text-[40px] font-bold mt-3 tracking-tight">{title}</h2>
        </div>
        <Link to={link} className="text-sm shrink-0 font-semibold text-racing hover:underline">
          {action} ↗
        </Link>
      </div>
      {cars.length === 0 && (
        <p className="rounded-xl border border-graphite bg-carbon p-6 text-steel">
          No active demo lots. Browse the auction house to review ended auctions.
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map((car) => (
          <div key={car.id} data-reveal>
            <CarCard car={car} />
          </div>
        ))}
      </div>
    </section>
  )
}

function SellSection() {
  return (
    <section data-scene className="bg-racing text-night">
      <div className={`${container} py-14 lg:py-20`} data-reveal>
        <p className="text-xs font-semibold tracking-[0.2em]">06 / SELL WITH MAZAD</p>
        <h2 className="font-heading text-5xl lg:text-[88px] leading-none font-bold mt-4 tracking-tight">
          READY TO SELL?
        </h2>
        <p className="mt-4 font-semibold">Set a price or open the bidding.</p>
        <Link
          to="/seller/add-car"
          className="mt-6 inline-flex rounded-lg bg-night text-white px-6 py-4 font-semibold hover:bg-carbon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-night"
        >
          List My Car ↗
        </Link>
      </div>
    </section>
  )
}

function Home() {
  const { featuredCars, liveAuctions, auctionCars } = useAuctions()
  const porsche = auctionCars.find((c) => c.id === 'porsche-911-gt3-rs')
  const { user } = useAuth()
  const pageRef = useRef(null)
  useHomeMotion(pageRef)

  return (
    <div ref={pageRef}>
      <HeroSection porsche={porsche} />
      <PrecisionSection porsche={porsche} />
      <AccelerationSection />
      <InventorySection
        label="04 / Curated Inventory"
        title="The Collection"
        cars={featuredCars}
        link="/marketplace"
        action="Browse All"
      />
      <InventorySection
        label="05 / On The Clock"
        title="Live Auctions"
        cars={liveAuctions}
        link="/auctions"
        action="All Lots"
      />
      {(!user || user.role === 'seller') && <SellSection />}
    </div>
  )
}

export default Home
