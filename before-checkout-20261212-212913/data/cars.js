import porsche from '../assets/images/porsche-hero.png'
import bmw from '../assets/images/bmw-m4.webp'
import ferrari from '../assets/images/ferrari-f8.webp'
import audi from '../assets/images/audi-r8.webp'
import nissan from '../assets/images/nissan-gtr.webp'

// Sample inventory for the frontend. Later this comes from the API.
export const cars = [
    { id: 'porsche-911-gt3-rs', make: 'Porsche', model: '911 GT3 RS', year: 2024, mileage: 3200, location: 'Amman', price: 248000, type: 'auction', timeLeft: '00:18:42', image: porsche },
    { id: 'bmw-m4-competition', make: 'BMW', model: 'M4 Competition', year: 2023, mileage: 12400, location: 'Amman', price: 86500, type: 'sale', image: bmw },
    { id: 'ferrari-f8-tributo', make: 'Ferrari', model: 'F8 Tributo', year: 2021, mileage: 8100, location: 'Aqaba', price: 299000, type: 'auction', timeLeft: '01:41:07', image: ferrari },
    { id: 'audi-r8-v10', make: 'Audi', model: 'R8 V10', year: 2022, mileage: 9200, location: 'Amman', price: 165000, type: 'sale', image: audi },
    { id: 'nissan-gt-r', make: 'Nissan', model: 'GT-R', year: 2020, mileage: 18600, location: 'Irbid', price: 118000, type: 'auction', timeLeft: '03:26:08', image: nissan },
]

export const featuredCars = [cars[1], cars[3], cars[0]]
export const liveAuctions = cars.filter((car) => car.type === 'auction')
