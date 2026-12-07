
import React, { useEffect, useState } from 'react'
import { getCart, updateCartQuantity, removeFromCart } from '../Services/API'
import { saveCart, getLocalCart , addToSyncQueue , registerBackgroundSync} from '../Services/IndexedDB'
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

        const newQuantity = item.quantity + 1

        const updatedCart = cart.map((product) => {
            if (product.id === item.id) {
                return { ...product, quantity: product.quantity + 1 }
            }
            return product
        })

        setCart(updatedCart)

        // Save updated cart in IndexedDB
        await saveCart(updatedCart)

        try {
            // Update backend only if online and item has a backend ID
            if (navigator.onLine && !String(item.id).startsWith("local-")) {

                await updateCartQuantity(item.id, newQuantity)

            } else {

                throw new Error("Save quantity operation for later")

            }

        } catch (error) {

            // Store quantity operation for synchronization
            await addToSyncQueue({
                type: "quantity",
                productId: item.productId,
                quantity: newQuantity
            })

            await registerBackgroundSync()

            console.log("Quantity operation saved in SyncQueue")
        }
    }

    // Decrease quantity
    const decreaseQuantity = async (item) => {

        const newQuantity = item.quantity - 1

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

            try {
                if (navigator.onLine && !String(item.id).startsWith("local-")) {

                    await updateCartQuantity(item.id, newQuantity)

                } else {

                    throw new Error("Save quantity operation for later")

                }

            } catch (error) {

                await addToSyncQueue({
                    type: "quantity",
                    productId: item.productId,
                    quantity: newQuantity
                })

                await registerBackgroundSync()

                console.log("Quantity operation saved in SyncQueue")
            }
        }
    }

    // Remove item from cart
    const deleteItem = async (id) => {

        const item = cart.find((product) => product.id === id)

        const updatedCart = cart.filter((item) => item.id !== id)

        setCart(updatedCart)

        // Save updated cart in IndexedDB
        await saveCart(updatedCart)

    try {
            if (navigator.onLine && !String(id).startsWith("local-")) {

                await removeFromCart(id)

            } else {

                throw new Error("Save delete operation for later")

            }

        } catch (error) {

            await addToSyncQueue({
                type: "delete",
                productId: item.productId
            })

            await registerBackgroundSync()

            console.log("Delete operation saved in SyncQueue")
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
