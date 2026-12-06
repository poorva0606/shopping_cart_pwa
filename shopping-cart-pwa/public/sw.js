//install event  -- running service worker event
//self means service worker itself - It allows us to access Service Worker APIs and listen for its events

self.addEventListener("install" , (event)=>{
    console.log("Service Worker Installed!");

    self.skipWaiting();
});


//activate event
self.addEventListener("activate" , (event)=>{
    console.log("Service Worker Activated!!");


//This allows the activated Service Worker to take control of eligible open pages within its scope without waiting for a navigation
    event.waitUntil(self.clients.claim());
})


//step 3- registering the service worker. in main.jsx