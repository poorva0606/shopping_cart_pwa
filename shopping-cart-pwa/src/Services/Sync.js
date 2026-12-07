
import {
    getSyncQueue,
    removeSyncQueueItem,
    saveCart
} from './IndexedDB'

import {
    getCart,
    addToCart,
    updateCartQuantity,
    removeFromCart
} from './API'

// Prevent multiple sync operations from running together
let isSyncing = false     //check whether offline cart synchronization is already running or not

export const syncCart = async () => {

    // Do not sync if internet is unavailable
    if (!navigator.onLine || isSyncing) {
        return
    }

    isSyncing = true      //mark synchronization as started

    try {

        // Get all pending offline operations
        const operations = await getSyncQueue()

        // Process operations one by one, in order
        for (const operation of operations) {

        // Stop synchronization if internet disconnects
        if (!navigator.onLine) {
        throw new Error("Internet connection lost")
    }

            if (operation.type === "add") {

                // Add the product to the backend cart
                await addToCart(operation.product)

            }

            else if (operation.type === "quantity") {

                // Find the product in the backend cart
                const backendCart = await getCart()

                const existingProduct = backendCart.find((item) => {
                    return String(item.productId) === String(operation.productId)
                })

                if (!existingProduct) {
                    throw new Error("Product not found in backend cart")
                }

                // Update its quantity
                await updateCartQuantity(
                    existingProduct.id,
                    operation.quantity
                )

            }

            else if (operation.type === "delete") {

                // Find the product in the backend cart
                const backendCart = await getCart()

                const existingProduct = backendCart.find((item) => {
                    return String(item.productId) === String(operation.productId)
                })

                // Delete it if it exists
                if (existingProduct) {
                    await removeFromCart(existingProduct.id)
                }
            }

            // Remove the operation only after it succeeds
            await removeSyncQueueItem(operation.id)
        }

        // Fetch the latest backend cart
        const updatedCart = await getCart()

        // Update IndexedDB with backend cart data
        await saveCart(updatedCart)

        console.log("Cart synchronized successfully")

    } catch (error) {

        console.log("Cart synchronization failed:", error)

    } finally {

        isSyncing = false

    }
}
