const API_URL = "http://localhost:3000";

export const getProducts = async(category) => {
    const response = await fetch(`${API_URL}/products`);

    const data = await response.json();
    return data;
}



export const getCart = async () => {
    const response = await fetch(`${API_URL}/cart`)
    const data = await response.json()
    return data
}

export const addToCart = async (product) => {
    const cart = await getCart()

    const existingProduct = cart.find((item) => {
        return String(item.productId) === String(product.id)
    })

    if (existingProduct) {
        const response = await fetch(`${API_URL}/cart/${existingProduct.id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                quantity: existingProduct.quantity + 1
            })
        })

        return response.json()
    }

    const response = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            productId: product.id,
            productName: product.productName,
            description: product.description,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity: 1
        })
    })

    return response.json()
}

export const updateCartQuantity = async (id, quantity) => {
    const response = await fetch(`${API_URL}/cart/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ quantity })
    })

    return response.json()
}

export const removeFromCart = async (id) => {
    await fetch(`${API_URL}/cart/${id}`, {
        method: "DELETE"
    })
}