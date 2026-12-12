import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import CarCard from '../../components/cars/CarCard.jsx'
import CarFilters from '../../components/cars/CarFilters.jsx'
import CarDetails from '../../components/cars/CarDetails.jsx'
import { useAuctions } from '../../context/AuctionContext.js'
import { initialFilters, filterCars } from '../../utils/filterCars.js'

function Marketplace({ auctionOnly = false }) {
    const [filters, setFilters] = useState(initialFilters)
    const [appliedFilters, setAppliedFilters] = useState(initialFilters)
    const [sortBy, setSortBy] = useState(auctionOnly ? 'ending' : 'newest')
    const [searchParams] = useSearchParams()
    const selectedId = searchParams.get('car')

    const { inventory: allCars, auctionCars } = useAuctions()
    const inventory = auctionOnly ? auctionCars : allCars
    const backPath = auctionOnly ? '/auctions' : '/marketplace'

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [selectedId])

    function updateFilter(name, value) {
        setFilters((previous) => ({
            ...previous,
            [name]: value,
            ...(name === 'make' ? { model: '' } : {}),
        }))
    }

    function resetFilters() {
        setFilters(initialFilters)
        setAppliedFilters(initialFilters)
        setSortBy(auctionOnly ? 'ending' : 'newest')
    }

    const visibleCars = filterCars(inventory, appliedFilters, sortBy)
    const selectedCar = inventory.find((car) => car.id === selectedId)

    if (selectedId) {
        return selectedCar ? (
            <CarDetails key={selectedCar.id} car={selectedCar} backPath={backPath} />
        ) : (
            <section className="max-w-[1440px] mx-auto px-5 lg:px-16 py-20">
                <h1 className="font-heading text-4xl font-bold">Vehicle not found</h1>
                <Link to={backPath} className="mt-6 inline-block text-racing">← Back to listings</Link>
            </section>
        )
    }

    return (
        <section className="max-w-[1440px] mx-auto px-5 lg:px-16 py-10 sm:py-14">
            <p className="text-racing text-xs font-semibold tracking-[0.2em] uppercase">
                {auctionOnly ? 'Auction house / Live now' : 'Inventory / Jordan'}
            </p>

            <h1 className="mt-4 font-heading text-4xl sm:text-6xl font-bold tracking-tight">
                {auctionOnly ? 'Live Auctions' : 'Marketplace'}
            </h1>

            <p className="mt-4 mb-8 text-steel max-w-xl">
                {auctionOnly
                    ? 'Explore timed auctions. Bids and countdowns are simulated locally.'
                    : 'Discover your next drive. Search our collection of performance vehicles.'}
            </p>

            <CarFilters
                cars={inventory}
                filters={filters}
                onChange={updateFilter}
                onApply={() => setAppliedFilters({ ...filters })}
                onReset={resetFilters}
                auctionOnly={auctionOnly}
            />

            <div className="flex flex-wrap justify-between items-center gap-3 mt-9 mb-6">
                <h2 aria-live="polite" className="font-heading font-bold text-2xl">
                    {visibleCars.length} {visibleCars.length === 1 ? 'vehicle' : 'vehicles'}
                </h2>

                <div className="flex items-center gap-2">
                    <label htmlFor="sort-cars" className="text-xs text-steel">Sort by</label>
                    <select id="sort-cars" value={sortBy} onChange={(event) => setSortBy(event.target.value)}
                        className="rounded-lg bg-night text-racing border border-graphite px-3 py-2 outline-none focus:border-racing text-sm">
                        {auctionOnly && <option value="ending">Ending first</option>}
                        <option value="newest">Newest model year</option>
                        <option value="price-low">Price: Low to high</option>
                        <option value="price-high">Price: High to low</option>
                    </select>
                </div>
            </div>

            {visibleCars.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleCars.map((car) => <CarCard key={car.id} car={car} />)}
                </div>
            ) : (
                <div className="rounded-xl border border-graphite bg-carbon p-8 sm:p-12 text-center">
                    <h3 className="font-heading font-bold text-2xl">No vehicles found</h3>
                    <p className="text-steel mt-3 mb-6">Try another search or reset your filters.</p>
                    <Button onClick={resetFilters}>Reset Filters</Button>
                </div>
            )}
        </section>
    )
}

export default Marketplace
