
import React, { createContext, useEffect, useState } from 'react'
import { getLocalCart } from '../Services/IndexedDB'

export const CartContext = createContext()

const CartProvider = ({ children }) => {

    const [cartCount, setCartCount] = useState(0)

    // Get the latest cart count from IndexedDB
    const refreshCartCount = async () => {
        const cart = await getLocalCart()

        const totalItems = cart.reduce((total, item) => {
            return total + item.quantity
        }, 0)

        setCartCount(totalItems)
    }

    useEffect(() => {
        refreshCartCount()
    }, [])

    return (
        <CartContext.Provider value={{ cartCount, refreshCartCount }}>
            {children}
        </CartContext.Provider>
    )
}

export default CartProvider
