import { createContext, useContext } from 'react'

export const AuctionContext = createContext(null)

export function useAuctions() {
    const context = useContext(AuctionContext)
    if (!context) throw new Error('useAuctions must be used inside AuctionProvider.')
    return context
}
