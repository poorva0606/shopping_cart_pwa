
import { createRoot } from 'react-dom/client'
import { dbPromise } from './Services/IndexedDB.js'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import CartProvider from './context/CartContext.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <CartProvider>
    <App />
    </CartProvider>
  </BrowserRouter>
)


if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {


//navigator.service worker checks whether the browser supports service worker or not
        navigator.serviceWorker.register("/sw.js")
            .then((registration) => {
                console.log("Service Worker Registered:", registration);
            })
            .catch((error) => {
                console.log("Service Worker Registration Failed:", error);
            })

    })
}


//to check whether db objects are created or not
dbPromise.then((db) => {
    console.log("IndexedDB Created Successfully!")
    console.log("Database Name:", db.name)
    console.log("Object Stores:", Array.from(db.objectStoreNames))
}).catch((error) => {
    console.log("IndexedDB Error:", error)
})
