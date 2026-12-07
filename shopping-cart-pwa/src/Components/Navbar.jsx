
import React, { useEffect, useState, useContext } from 'react'
import { Link } from "react-router-dom"
import './Navbar.css'
import { CartContext } from '../context/CartContext'

const Navbar = () => {

  // Store internet connection status
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const { cartCount } = useContext(CartContext) //cart count

  useEffect(() => {

    // When internet connection returns
    const handleOnline = () => {
      setIsOnline(true)
    }

    // When internet connection is lost
    const handleOffline = () => {
      setIsOnline(false)
    }

    // Listen for connection changes
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Remove event listeners when component unmounts
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }

  }, [])

  return (
    <nav className="navbar">

      <h1 className="logo">Shopping Cart</h1>

      <div className="nav-links">

        <Link to='/'>Mens</Link>
        <Link to='/womens'>Womens</Link>
        <Link to='/kids'>Kids</Link>
        <Link to='/electronics'>Electronics</Link>
        <Link to='/cart'>Cart ({cartCount})</Link>

        {/* Online / Offline Indicator */}
        <div className={`connection-status ${isOnline ? "online" : "offline"}`}>

          <span className="status-dot"></span>

          {isOnline ? "Online" : "Offline"}

        </div>

      </div>

    </nav>
  )
}

export default Navbar
