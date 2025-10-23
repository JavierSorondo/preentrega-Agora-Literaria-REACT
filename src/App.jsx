import React from 'react'
import ScrollToTop from './pages/scrollToTop.jsx';
import Busqueda from './pages/busqueda.jsx'
import Inicio from './pages/inicio'
import Catalogo from './pages/catalogo.jsx'
import Recomendaciones from './pages/recomendaciones.jsx'
import Reseñas from './pages/reseñas.jsx'
import Contacto from './pages/contacto.jsx'
import Navbar from './pages/navbar.jsx'
import Footer from './pages/footer'
import { Routes, Route, BrowserRouter } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div>
        <Navbar />
          <Routes>
            <Route path='/' element={<Inicio />} />
            <Route path='/inicio' element={<Inicio />} />
            <Route path='/busqueda' element={<Busqueda />} />
            <Route path='/catalogo' element={<Catalogo />} />
            <Route path='/recomendaciones' element={<Recomendaciones />} />
            <Route path='/reseñas' element={<Reseñas />} />
            <Route path='/contacto' element={<Contacto />} />
          </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
