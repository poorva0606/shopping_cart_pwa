
import { openDB } from 'idb'

const DB_NAME = "ShoppingDB"  //DB_NAME is the database name
const DB_VERSION = 1          //DB_VERSION controls database schema versions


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
