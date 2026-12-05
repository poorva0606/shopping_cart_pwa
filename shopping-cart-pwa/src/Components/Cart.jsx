
import React, { useEffect, useState } from 'react'
import { getCart, updateCartQuantity, removeFromCart } from '../Services/API'
import "./Cart.css"

const Cart = () => {

    const [cart, setCart] = useState([])

    const fetchCart = async () => {
        const data = await getCart()
        setCart(data)
    }

    useEffect(() => {
        fetchCart()
    }, [])

    const increaseQuantity = async (item) => {
        await updateCartQuantity(item.id, item.quantity + 1)
        fetchCart()
    }

    const decreaseQuantity = async (item) => {
        if (item.quantity > 1) {
            await updateCartQuantity(item.id, item.quantity - 1)
            fetchCart()
        }
    }

    const deleteItem = async (id) => {
        await removeFromCart(id)
        fetchCart()
    }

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
