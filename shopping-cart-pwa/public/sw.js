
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

    // Check whether the browser is opening a page
    if (event.request.mode === "navigate") {

        // First try to fetch the page from the network
        event.respondWith(
            fetch(event.request)
                .catch(async () => {

                    // If offline, show the cached home page
                    return await caches.match("/") ||
                           await caches.match("/offline.html")

                })
        )
    }

    // Handle CSS, JavaScript, images and other files
    else {

        event.respondWith(
            caches.match(event.request)
                .then((cachedResponse) => {

                    // If file is available in cache, return it
                    if (cachedResponse) {
                        return cachedResponse
                    }

                    // Otherwise, fetch it from the network
                    return fetch(event.request)
                        .then(async (response) => {

                            // Save the fetched file in cache
                            const cache = await caches.open(CACHE_NAME)

                            await cache.put(event.request, response.clone())

                            return response
                        })
                })
        )
    }

})