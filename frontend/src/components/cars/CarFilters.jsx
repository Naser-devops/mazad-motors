import Input from '../ui/Input.jsx'
import Button from '../ui/Button.jsx'

function FilterSelect({ id, label, value, options, onChange, emptyLabel }) {
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor={id} className="text-sm font-medium">{label}</label>
            <select
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-lg border border-graphite bg-carbon px-3 py-3 text-sm text-white outline-none focus:border-racing"
            >
                <option value="">{emptyLabel}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        </div>
    )
}

function uniqueOptions(cars, property) {
    return [...new Set(cars.map((car) => String(car[property])))]
        .sort((a, b) => property === 'year' ? Number(b) - Number(a) : a.localeCompare(b))
        .map((value) => ({ value, label: value }))
}

function CarFilters({ cars, filters, onChange, onApply, onReset, auctionOnly = false }) {
    const models = filters.make ? cars.filter((car) => car.make === filters.make) : cars
    const budgets = [90000, 100000, 150000, 200000, 250000, 300000].map((value) => ({
        value: String(value),
        label: '$' + value.toLocaleString('en-US') + ' or less',
    }))

    function handleSubmit(event) {
        event.preventDefault()
        onApply()
    }

    return (
        <form onSubmit={handleSubmit} className="rounded-xl border border-graphite bg-carbon p-4 sm:p-5 space-y-5">
            <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
                <Input
                    id="car-search"
                    label="Search"
                    placeholder="Make, model or keyword"
                    value={filters.search}
                    onChange={(event) => onChange('search', event.target.value)}
                />
                <FilterSelect id="car-location" label="Location" value={filters.location} emptyLabel="All cities"
                    options={uniqueOptions(cars, 'location')} onChange={(value) => onChange('location', value)} />
                <FilterSelect id="car-budget" label="Budget (USD)" value={filters.maxPrice} emptyLabel="Any price"
                    options={budgets} onChange={(value) => onChange('maxPrice', value)} />
                <Button type="submit">Search</Button>
            </div>

            <div className={`grid items-end grid-cols-1 gap-3 sm:grid-cols-2 ${auctionOnly ? "lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]" : "lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"}`}>
                <FilterSelect id="car-make" label="Make" value={filters.make} emptyLabel="All makes"
                    options={uniqueOptions(cars, 'make')} onChange={(value) => onChange('make', value)} />
                <FilterSelect id="car-model" label="Model" value={filters.model} emptyLabel="All models"
                    options={uniqueOptions(models, 'model')} onChange={(value) => onChange('model', value)} />
                <FilterSelect id="car-year" label="Year" value={filters.year} emptyLabel="Any year"
                    options={uniqueOptions(cars, 'year')} onChange={(value) => onChange('year', value)} />
                {!auctionOnly && (
                    <FilterSelect id="car-type" label="Sale type" value={filters.type} emptyLabel="All types"
                        options={[{ value: 'sale', label: 'Direct sale' }, { value: 'auction', label: 'Auction' }]}
                        onChange={(value) => onChange('type', value)} />
                )}
                <Button variant="outline" onClick={onReset}>Reset</Button>
            </div>
        </form>
    )
}

export default CarFilters
