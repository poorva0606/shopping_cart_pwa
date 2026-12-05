

import React from 'react'
import { Route, Routes } from "react-router-dom"
import MenCollection from './Components/MenCollection'
import WomenCollection from './Components/WomenCollection'
import KidsCollection from './Components/KidsCollection'
import Electronics from './Components/Electronics'
import Cart from './Components/Cart'
import Navbar from './Components/Navbar'

const App = () => {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<MenCollection />} />
        <Route path="/womens" element={<WomenCollection />} />
        <Route path="/kids" element={<KidsCollection />} />
        <Route path="/electronics" element={<Electronics />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
    </div>
  )
}

export default App
