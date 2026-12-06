
import { createRoot } from 'react-dom/client'

import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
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
