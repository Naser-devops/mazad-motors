// This function has no React dependency. The same data and options always give the same result.
export const initialFilters = {
    search: '',
    make: '',
    model: '',
    year: '',
    location: '',
    maxPrice: '',
    type: '',
}

function secondsLeft(car) {
    if (!car.timeLeft) return Infinity
    const [hours, minutes, seconds] = car.timeLeft.split(':').map(Number)
    return hours * 3600 + minutes * 60 + seconds
}

export function filterCars(cars, filters, sortBy = 'newest') {
    const keywords = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean)

    const result = cars.filter((car) => {
        const searchable = `${car.make} ${car.model} ${car.year} ${car.location}`.toLowerCase()

        const matchesSearch = keywords.every((word) => searchable.includes(word))
        const matchesMake = !filters.make || car.make === filters.make
        const matchesModel = !filters.model || car.model === filters.model
        const matchesYear = !filters.year || car.year === Number(filters.year)
        const matchesLocation = !filters.location || car.location === filters.location
        const matchesPrice = !filters.maxPrice || car.price <= Number(filters.maxPrice)
        const matchesType = !filters.type || car.type === filters.type

        return matchesSearch && matchesMake && matchesModel &&
            matchesYear && matchesLocation && matchesPrice && matchesType
    })

    // filter() produces a new array, so sorting this result does not mutate the original cars.
    return result.sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price
        if (sortBy === 'price-high') return b.price - a.price
        if (sortBy === 'ending') {
            const first = secondsLeft(a)
            const second = secondsLeft(b)
            return first === second ? 0 : first - second
        }
        return b.year - a.year
    })
}
