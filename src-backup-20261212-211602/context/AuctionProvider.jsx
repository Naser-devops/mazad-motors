import { useAuth } from './AuthContext.js'
import { useEffect, useReducer, useState } from 'react'
import { AuctionContext } from './AuctionContext.js'
import { cars as seedCars, featuredCars as seedFeatured } from '../data/cars.js'
import { auctionReducer, countdown, isAuctionOpen, restoreLots } from '../utils/auctionEngine.js'

const STORAGE_KEY = 'mazad-demo-auctions-v1'

function initialState() {
    let saved = null
    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    } catch {
        // If storage is disabled or invalid, start with demo inventory.
    }
    return { lots: restoreLots(seedCars, saved, Date.now()), feedback: {} }
}

export function AuctionProvider({ children }) {
    const { user } = useAuth()
    const [state, dispatch] = useReducer(auctionReducer, undefined, initialState)
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lots))
        } catch {
            // The demo still runs without persistent storage.
        }
    }, [state.lots])

    // Derive current prices and countdowns from the shared auction records.
    const inventory = seedCars.map((car) => {
        const lot = state.lots[car.id]
        return lot ? {
            ...car,
            price: lot.highestBid,
            timeLeft: countdown(lot, now),
            active: isAuctionOpen(lot, now),
        } : car
    })

    const auctionCars = inventory.filter((car) => car.type === 'auction')
    const liveAuctions = auctionCars.filter((car) => car.active)
    const featuredCars = seedFeatured.map((car) => inventory.find((item) => item.id === car.id))

    function placeBid(id, amount) {
        if (user?.role !== 'buyer') return
        dispatch({ type: 'PLACE_BID', id, amount, owner: user.id, now: Date.now() })
    }

    function simulateBid(id) {
        if (user?.role !== 'buyer') return
        dispatch({ type: 'SIMULATE_BID', id, now: Date.now() })
    }

    function endDemo(id) {
        if (user?.role !== 'buyer') return
        const time = Date.now()
        dispatch({ type: 'END_DEMO', id, now: time })
        setNow(time)
    }

    function restartDemo(id) {
        if (user?.role !== 'buyer') return
        const car = seedCars.find((item) => item.id === id)
        if (!car || car.type !== 'auction') return
        const time = Date.now()
        dispatch({ type: 'RESTART_DEMO', id, car, now: time })
        setNow(time)
    }

    function clearFeedback(id) {
        dispatch({ type: 'CLEAR_FEEDBACK', id })
    }

    return (
        <AuctionContext.Provider value={{
            lots: state.lots, feedback: state.feedback, now,
            inventory, auctionCars, liveAuctions, featuredCars,
            placeBid, simulateBid, endDemo, restartDemo, clearFeedback,
        }}>
            {children}
        </AuctionContext.Provider>
    )
}
