
import { openDB } from 'idb'

const DB_NAME = "ShoppingDB"  //DB_NAME is the database name
const DB_VERSION = 2          //DB_VERSION controls database schema versions


//openDB() creates or opens an IndexedDB database
export const dbPromise = openDB(DB_NAME, DB_VERSION, {

    //upgrade() runs when the database is first created or its version increases
    upgrade(db) {
        if (!db.objectStoreNames.contains("products")) {

            //createObjectStore() creates a storage collection
            db.createObjectStore("products", {
                keyPath: "id"       //keyPath defines which property uniquely identifies each record
            })
        }

        if (!db.objectStoreNames.contains("cart")) {
            db.createObjectStore("cart", {
                keyPath: "id"
            })
        }

        if (!db.objectStoreNames.contains("syncQueue")) {
            db.createObjectStore("syncQueue", {
                keyPath: "id",
                autoIncrement: true             //autoIncrement automatically generates IDs
            })
        }
    }
})



// Save products - recieves an array of products , opens the products object store , uses put() to save each product
//If a product with the same ID already exists, it updates that record instead of creating a duplicate
export const saveProducts = async (products) => {
    const db = await dbPromise

    const tx = db.transaction("products", "readwrite")

    await Promise.all([
        ...products.map((product) => tx.store.put(product)),
        tx.done
    ])
}

// Get all products
export const getLocalProducts = async () => {
    const db = await dbPromise

    return db.getAll("products")
}



// Save cart items
export const saveCart = async (cartItems) => {

    const db = await dbPromise

    const tx = db.transaction("cart", "readwrite")

    // Remove old cart data before saving updated cart
    await tx.store.clear()

    // Save all cart items
    await Promise.all([
        ...cartItems.map((item) => tx.store.put(item)),
        tx.done
    ])
}


// Get all cart items
export const getLocalCart = async () => {

    const db = await dbPromise

    return db.getAll("cart")
}



// Add an operation to syncQueue- this will save an offline operation
export const addToSyncQueue = async (operation) => {

    const db = await dbPromise

    await db.add("syncQueue", operation)
}


// Get all pending operations
export const getSyncQueue = async () => {

    const db = await dbPromise

    return db.getAll("syncQueue")
}


// Delete one completed operation from syncQueue
export const removeSyncQueueItem = async (id) => {

    const db = await dbPromise

    await db.delete("syncQueue", id)
}


// Delete all pending operations
export const clearSyncQueue = async () => {

    const db = await dbPromise

    await db.clear("syncQueue")
}


// Register background sync
export const registerBackgroundSync = async () => {

    try {

        const registration = await navigator.serviceWorker.ready

        if (registration.sync) {

            await registration.sync.register("sync-cart")

            console.log("Background Sync Registered")

        } else {

            console.log("Background Sync is not supported")

        }

    } catch (error) {

        console.log("Background Sync Registration Error:", error)

    }
}