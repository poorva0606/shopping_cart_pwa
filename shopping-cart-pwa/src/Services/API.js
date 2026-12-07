
const API_URL = "http://localhost:3000";

// Fetch all products
export const getProducts = async () => {
    const response = await fetch(`${API_URL}/products`);

    if (!response.ok) {
        throw new Error("Failed to fetch products");
    }

    return await response.json();
}

// Fetch cart
export const getCart = async () => {
    const response = await fetch(`${API_URL}/cart`);

    if (!response.ok) {
        throw new Error("Failed to fetch cart");
    }

    return await response.json();
}

// Add product to cart
export const addToCart = async (product) => {

    console.log("Adding product:", product);

    const cart = await getCart();

    const existingProduct = cart.find((item) => {
        return String(item.productId) === String(product.id);
    });

    let response;

    if (existingProduct) {

        response = await fetch(`${API_URL}/cart/${existingProduct.id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                quantity: existingProduct.quantity + 1
            })
        });

    } else {

        response = await fetch(`${API_URL}/cart`, {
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
        });
    }

    if (!response.ok) {
        throw new Error("Failed to add product to backend cart");
    }

    const result = await response.json();

    console.log("Backend cart response:", result);

    return result;
}

// Update quantity
export const updateCartQuantity = async (id, quantity) => {
    const response = await fetch(`${API_URL}/cart/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ quantity })
    });

    if (!response.ok) {
        throw new Error("Failed to update quantity");
    }

    return await response.json();
}

// Delete product
export const removeFromCart = async (id) => {
    const response = await fetch(`${API_URL}/cart/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        throw new Error("Failed to delete product");
    }
}
