
import React, { useEffect, useState } from 'react'
import { getProducts, addToCart } from '../Services/API'
import { saveProducts, getLocalProducts } from '../Services/IndexedDB'
import "./Electronics.css"

const Electronics = () => {

    const [products, setProducts] = useState([])

    useEffect(() => {

        const fetchProducts = async () => {

            try {
                const data = await getProducts()

                const electronics = data.filter((product) => {
                    return product.category === "electronics"
                })

                setProducts(electronics)

                await saveProducts(electronics)
            }

            catch (error) {

                console.log("Fetching from IndexedDB")

                const localProducts = await getLocalProducts()

                const electronics = localProducts.filter((product) => {
                    return product.category === "electronics"
                })

                setProducts(electronics)
            }
        }

        fetchProducts()

    }, [])

    return (
        <div>
            <h1>Electronics</h1>

            <div className="products">

                {
                    products.map((product) => (
                        <div key={product.id} className="product-card">

                            <img src={product.image} alt={product.productName} />

                            <div className="product-info">
                                <h3>{product.productName}</h3>
                                <p>{product.description}</p>
                                <h4>₹{product.price}</h4>

                                <button onClick={() => addToCart(product)}>
                                    Add to Cart
                                </button>
                            </div>

                        </div>
                    ))
                }

            </div>
        </div>
    )
}

export default Electronics
