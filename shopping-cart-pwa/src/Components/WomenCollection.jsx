
import React, { useEffect, useState , useContext} from 'react'
import { getProducts, addToCart, getCart } from '../Services/API'
import { saveProducts, getLocalProducts, saveCart, getLocalCart  ,  addToSyncQueue , getSyncQueue,  registerBackgroundSync} from '../Services/IndexedDB'
import "./WomenCollection.css"
import { syncCart } from '../Services/Sync' 
import { CartContext } from '../context/CartContext'

const WomensCollection = () => {

    const [products, setProducts] = useState([])
    const { refreshCartCount } = useContext(CartContext)

    // Fetch products from backend or IndexedDB
    useEffect(() => {

        const fetchProducts = async () => {

            try {
                // Get products from JSON Server
                const data = await getProducts()

                // Filter only women's products
                const womens = data.filter((product) => {
                    return product.category === "womens"
                })

                setProducts(womens)

                // Save women's products in IndexedDB
                await saveProducts(womens)
            }

            catch (error) {

                console.log("Fetching from IndexedDB")

                // Get products from IndexedDB when offline
                const localProducts = await getLocalProducts()

                // Filter only women's products
                const womens = localProducts.filter((product) => {
                    return product.category === "womens"
                })

                setProducts(womens)
            }
        }

        fetchProducts()

    }, [])

    
        //Automatically sync when internet returns
    useEffect(() => {
    
        const handleOnline = () => {
            console.log("Internet connected. Syncing cart...")
            syncCart()
        }
    
        // Listen for internet connection
        window.addEventListener("online", handleOnline)
    
        // Remove listener when component unmounts
        return () => {
            window.removeEventListener("online", handleOnline)
        }
    
    }, [])

    // Add product to cart
    const handleAddToCart = async (product) => {

        // Check whether internet is available
        if (navigator.onLine) {

            try {
                // Add product to JSON Server
                await addToCart(product)

                // Get updated cart from backend
                const updatedCart = await getCart()

                // Save updated cart in IndexedDB
                await saveCart(updatedCart)
                await refreshCartCount()

                return
            }

            catch (error) {
                console.log("Backend unavailable, saving cart locally")
            }
        }

        // Get existing cart items from IndexedDB
        const cart = await getLocalCart()

        // Check whether the selected product already exists
        const existingProduct = cart.find((item) => {
            return String(item.productId) === String(product.id)
        })

        let updatedCart

        if (existingProduct) {

            // If product exists, increase its quantity by 1
            updatedCart = cart.map((item) => {

                if (String(item.productId) === String(product.id)) {
                    return { ...item, quantity: item.quantity + 1 }
                }

                return item
            })

        } else {

            // If product does not exist, create a new cart item
            const newProduct = {
                id: "local-" + product.id,
                productId: product.id,
                productName: product.productName,
                description: product.description,
                price: product.price,
                image: product.image,
                category: product.category,
                quantity: 1
            }

            // Add new product to existing cart array
            updatedCart = [...cart, newProduct]
        }

        // Save updated cart in IndexedDB
        await saveCart(updatedCart)
        await refreshCartCount()

         await addToSyncQueue({    //Add offline operation to syncQueue
                            type: "add",
                            product: product
                        })

                        await registerBackgroundSync()

                        const queue = await getSyncQueue()
                        console.log("Current Sync Queue:", queue)

        console.log("Product added to local cart")
    }

    return (
        <div>
            <h1>Women's Collection</h1>

            <div className="products">

                {
                    products.map((product) => (
                        <div key={product.id} className="product-card">

                            <img src={product.image} alt={product.productName} />

                            <div className="product-info">
                                <h3>{product.productName}</h3>
                                <p>{product.description}</p>
                                <h4>₹{product.price}</h4>

                                {/* Call handleAddToCart when button is clicked */}
                                <button onClick={() => handleAddToCart(product)}>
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

export default WomensCollection
