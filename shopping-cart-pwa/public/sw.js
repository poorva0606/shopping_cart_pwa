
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
