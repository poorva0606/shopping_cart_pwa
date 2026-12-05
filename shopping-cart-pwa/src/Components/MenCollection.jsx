import React from "react"
import { getProducts , addToCart } from "../Services/API"
import { useState, useEffect } from "react"
import "./MenCollection.css"

const MenCollection = () => {

    const [products, setProducts] = useState([])

    useEffect(() => {
        const fetchProducts = async () => {
            const data = await getProducts()
            
            const mensProducts = data.filter((product) =>{
              return product.category === "mens"
            })

            setProducts(mensProducts)
        }

        fetchProducts()
    }, [])

    return (
        <div>
            <h1>Men's Collection</h1>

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

export default MenCollection