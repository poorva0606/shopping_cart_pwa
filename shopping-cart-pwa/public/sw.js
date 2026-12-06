const CACHE_NAME = "shopping-app-v1"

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

                //fetch manifest.json
                const response = await fetch("/.vite/manifest.json")
                const manifest = await response.json()

                //extract asset paths
                const assets = Object.values(manifest).flatMap((item) => {
                    return [
                        item.file,
                        ...(item.css || []),
                        ...(item.assets || [])
                    ]
                })
                

                //remove duplicate files
                const uniqueAssets = [...new Set(assets)]

                //map adds / before every file path and then they all are added to cache
                await cache.addAll(
                    uniqueAssets.map((file) => "/" + file)
                )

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
        })
    )


    console.log("Service Worker Activated!!");


//This allows the activated Service Worker to take control of eligible open pages within its scope without waiting for a navigation
    event.waitUntil(self.clients.claim());
})


//step 3- registering the service worker. in main.jsx



// Fetch Event- this event will run when controlled page will make a request

self.addEventListener("fetch", (event) => {

    //This checks whether the browser is navigating to a page.
    if (event.request.mode === "navigate") {

        // If internet is available, it fetches the requested page.
        event.respondWith(
            fetch(event.request)

            // If the network request fails, it displays offline.html
                .catch(() => {
                    return caches.match("/offline.html")
                })
        )
    }


    //For CSS, JavaScript, images and other resources, it checks the cache first. 
    // If the resource isn't cached, it tries the network.
    else {
        event.respondWith(
            caches.match(event.request)
                .then((cachedResponse) => {
                    return cachedResponse || fetch(event.request)
                })
        )
    }

})