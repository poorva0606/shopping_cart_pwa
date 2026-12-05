import React from 'react'
import { Link } from "react-router-dom"
import './Navbar.css'

const Navbar = () => {
  return (
    <nav className="navbar">
      <h1 className="logo">Shopping Cart</h1>

      <div className="nav-links">
        <Link to='/'>Mens</Link>
        <Link to='/womens'>Womens</Link>
        <Link to='/kids'>Kids</Link>
        <Link to='/electronics'>Electronics</Link>
        <Link to='/cart'>Cart</Link>
      </div>
    </nav>
  )
}

export default Navbar