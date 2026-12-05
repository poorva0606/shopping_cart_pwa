import React from 'react'
import { useState , useEffect } from "react"
import { getProducts , addToCart } from '../Services/API'
import "./WomenCollection.css"

const WomenCollection = () => {
   const [products, setProducts] = useState([])

    useEffect(() => {
        const fetchProducts = async () => {
            const data = await getProducts()
            
            const womensProducts = data.filter((product) =>{
              return product.category === "womens"
            })

            setProducts(womensProducts)
        }

        fetchProducts()
    }, [])

    return (
        <div>
            <h1>Women's Collection</h1>

            <div className="products">

                {
                    products.map((product) => (
                        <div key={product.id} className="product-card">
                            <img src={product.image} alt={product.name} />

                            <div className = "product-info">
                            <h3>{product.productName}</h3>
                            <p>{product.description}</p>
                            <h4>₹{product.price}</h4>
                            <button onClick={() => addToCart(product)}>Add to Cart</button>
                            </div>

                        </div>
                    ))
                }

            </div>
        </div>
    )
}

export default WomenCollection
