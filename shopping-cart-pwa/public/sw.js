
const CACHE_NAME = "shopping-app-v3"

const APP_FILES = [
    "/",
    "/offline.html",
    "/manifest.json",
    "/icons/icon-192.png",
    "/icons/icon-512.png"
]


//install event  -- running service worker event
//self means service worker itself - It allows us to access Service Worker APIs and listen for its events

self.addEventListener("install" , (event)=>{


//create/open cache
event.waitUntil(
        caches.open(CACHE_NAME)
            .then(async (cache) => {

                console.log("Cache Opened")
                

                //add all files at once in cache
                await cache.addAll(APP_FILES)

                await self.skipWaiting()

            })
    )

    console.log("Service Worker Installed!")

})



//activate event
self.addEventListener("activate" , (event)=>{


//when service worker is activated , we want to fetch caches_name.. all caches will be deleted but not cache_name.. 
//promise.all will process everything at once and return a combined result
     event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName)
                    }
                })
            )
        }).then(() => self.clients.claim()) //This allows the activated Service Worker
        // to take control of eligible open pages within its scope without waiting for a navigation

    )


    console.log("Service Worker Activated!!");



})


//step 3- registering the service worker. in main.jsx



// Fetch Event- this event will run when controlled page will make a request


self.addEventListener("fetch", (event) => {

    // Get the URL of the requested resource
    const url = new URL(event.request.url)

    // Do not intercept requests going to JSON Server
    // Allow GET, POST, PATCH and DELETE requests to reach the backend directly
    if (url.origin === "http://localhost:3000") {
        return
    }

    // Only GET requests can be cached
    // POST, PATCH and DELETE requests are not cached
    if (event.request.method !== "GET") {
        return
    }

    // Check whether the request is for page navigation
    if (event.request.mode === "navigate") {

        // Try to load the requested page from the network
        event.respondWith(
            fetch(event.request)

                // If the internet is unavailable, show the cached page
                .catch(async () => {

                    // First try to show the cached home page
                    // If unavailable, show the offline page
                    return await caches.match("/") ||
                           await caches.match("/offline.html")
                })
        )

    } else {

        // Handle other GET requests such as CSS, JavaScript and images
        event.respondWith(

            // Check whether the requested resource already exists in cache
            caches.match(event.request)
                .then((cachedResponse) => {

                    // If a cached response exists, return it
                    if (cachedResponse) {
                        return cachedResponse
                    }

                    // If not found in cache, fetch it from the network
                    return fetch(event.request)
                        .then(async (response) => {

                            // Cache only successful network responses
                            if (response.ok) {

                                // Open the application cache
                                const cache = await caches.open(CACHE_NAME)

                                // Save a copy of the response in cache
                                await cache.put(
                                    event.request,
                                    response.clone()
                                )
                            }

                            // Return the original response to the browser
                            return response
                        })
                })
        )
    }
})



// Open existing IndexedDB database
const openShoppingDB = () => {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open("ShoppingDB", 2)

        request.onsuccess = () => {
            resolve(request.result)
        }

        request.onerror = () => {
            reject(request.error)
        }

    })
}


// Process pending cart operations
const processSyncQueue = async () => {

    const db = await openShoppingDB()

    try {

        // Get all pending operations
        const operations = await new Promise((resolve, reject) => {

            const transaction = db.transaction("syncQueue", "readonly")

            const request = transaction.objectStore("syncQueue").getAll()

            request.onsuccess = () => resolve(request.result)

            request.onerror = () => reject(request.error)

        })

        // Process operations one by one
        for (const operation of operations) {

            let response

            // ADD operation
            if (operation.type === "add") {

                // Get current backend cart
                const cartResponse = await fetch("http://localhost:3000/cart")

                if (!cartResponse.ok) {
                    throw new Error("Unable to fetch backend cart")
                }

                const backendCart = await cartResponse.json()

                // Check whether product already exists
                const existingProduct = backendCart.find((item) =>
                    String(item.productId) === String(operation.product.id)
                )

                if (existingProduct) {

                    response = await fetch(
                        `http://localhost:3000/cart/${existingProduct.id}`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                quantity: existingProduct.quantity + 1
                            })
                        }
                    )

                } else {

                    const product = operation.product

                    response = await fetch("http://localhost:3000/cart", {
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

                }

            }

            // QUANTITY operation
            else if (operation.type === "quantity") {

                const cartResponse = await fetch("http://localhost:3000/cart")

                if (!cartResponse.ok) {
                    throw new Error("Unable to fetch backend cart")
                }

                const backendCart = await cartResponse.json()

                const existingProduct = backendCart.find((item) =>
                    String(item.productId) === String(operation.productId)
                )

                if (!existingProduct) {
                    throw new Error("Product not found in backend cart")
                }

                response = await fetch(
                    `http://localhost:3000/cart/${existingProduct.id}`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            quantity: operation.quantity
                        })
                    }
                )

            }

            // DELETE operation
            else if (operation.type === "delete") {

                const cartResponse = await fetch("http://localhost:3000/cart")

                if (!cartResponse.ok) {
                    throw new Error("Unable to fetch backend cart")
                }

                const backendCart = await cartResponse.json()

                const existingProduct = backendCart.find((item) =>
                    String(item.productId) === String(operation.productId)
                )

                if (existingProduct) {

                    response = await fetch(
                        `http://localhost:3000/cart/${existingProduct.id}`,
                        {
                            method: "DELETE"
                        }
                    )

                }

            }

            // Stop if backend operation failed
            if (response && !response.ok) {
                throw new Error("Backend operation failed")
            }

            // Remove completed operation from queue
            await new Promise((resolve, reject) => {

                const transaction = db.transaction("syncQueue", "readwrite")

                transaction.objectStore("syncQueue").delete(operation.id)

                transaction.oncomplete = () => resolve()

                transaction.onerror = () => reject(transaction.error)

            })

            console.log("Synced operation:", operation.type)

        }

        console.log("Background cart synchronization completed")

    } finally {

        db.close()

    }
}


// Listen for Background Sync event
self.addEventListener("sync", (event) => {

    if (event.tag === "sync-cart") {

        console.log("Background Sync Started")

        event.waitUntil(processSyncQueue())

    }

})
