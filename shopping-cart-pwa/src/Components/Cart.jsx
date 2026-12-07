
import React, { useEffect, useState } from 'react'
import { getCart, updateCartQuantity, removeFromCart } from '../Services/API'
import { saveCart, getLocalCart } from '../Services/IndexedDB'
import "./Cart.css"

const Cart = () => {

    const [cart, setCart] = useState([])

    // Fetch cart data
 const fetchCart = async () => {
    try {
        const data = await getCart()

        console.log("Latest backend cart:", data)

        setCart(data)   //getting cart data from backend

        await saveCart(data)   //saving data in indexeddb

    } catch (error) {
        console.log("Backend fetch error:", error)

        const data = await getLocalCart()

        console.log("Latest IndexedDB cart:", data)

        setCart(data)
    }
}

useEffect(() => {
    fetchCart()
}, [])

    // Increase quantity
    const increaseQuantity = async (item) => {

        const updatedCart = cart.map((product) => {
            if (product.id === item.id) {
                return { ...product, quantity: product.quantity + 1 }
            }
            return product
        })

        setCart(updatedCart)

        // Save updated cart in IndexedDB
        await saveCart(updatedCart)

        // Update backend if online
        if (navigator.onLine) {
            try {
                await updateCartQuantity(item.id, item.quantity + 1)
            } catch (error) {
                console.log("Cart saved locally")
            }
        }
    }

    // Decrease quantity
    const decreaseQuantity = async (item) => {

        if (item.quantity > 1) {

            const updatedCart = cart.map((product) => {
                if (product.id === item.id) {
                    return { ...product, quantity: product.quantity - 1 }
                }
                return product
            })

            setCart(updatedCart)

            // Save updated cart in IndexedDB
            await saveCart(updatedCart)

            // Update backend if online
            if (navigator.onLine) {
                try {
                    await updateCartQuantity(item.id, item.quantity - 1)
                } catch (error) {
                    console.log("Cart saved locally")
                }
            }
        }
    }

    // Remove item from cart
    const deleteItem = async (id) => {

        const updatedCart = cart.filter((item) => item.id !== id)

        setCart(updatedCart)

        // Save updated cart in IndexedDB
        await saveCart(updatedCart)

        // Remove from backend if online
        if (navigator.onLine) {
            try {
                await removeFromCart(id)
            } catch (error) {
                console.log("Cart saved locally")
            }
        }
    }

    // Calculate total price
    const totalPrice = cart.reduce((total, item) => {
        return total + (item.price * item.quantity)
    }, 0)

    return (
        <div className="cart-container">

            <h1>My Shopping Cart</h1>

            {cart.length === 0 ? (
                <h2>Your cart is empty!</h2>
            ) : (

                <>
                    <div className="cart-products">

                        {cart.map((item) => (

                            <div className="cart-item" key={item.id}>

                                <img src={item.image} alt={item.productName} />

                                <div className="cart-info">

                                    <h3>{item.productName}</h3>

                                    <p>{item.description}</p>

                                    <h4>₹{item.price}</h4>

                                    <div className="quantity">

                                        <button onClick={() => decreaseQuantity(item)}>
                                            -
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button onClick={() => increaseQuantity(item)}>
                                            +
                                        </button>

                                    </div>

                                    <button onClick={() => deleteItem(item.id)}>
                                        Remove
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                    <div className="cart-total">
                        <h2>Total: ₹{totalPrice}</h2>
                    </div>

                </>

            )}

        </div>
    )
}

export default Cart
