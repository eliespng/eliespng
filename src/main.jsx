import React, { useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Gallery from './pages/Gallery.jsx'
import About from './pages/About.jsx'
import './index.css'

function Nav() {
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)

  // Le menu s'efface quand on descend dans les photos, revient quand on remonte.
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setSolid(y > 40)
      setHidden(y > 160 && y > last)
      last = y
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const top = section(pathname)
  useEffect(() => { setHidden(false) }, [top])

  if (pathname === '/') return null

  const link = ({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`
  return (
    <nav className={`site-nav ${hidden ? 'is-hidden' : ''} ${solid ? 'is-solid' : ''}`}>
      <NavLink to="/" className="nav-home">
        elies<span className="text-[#e9d9b4]">.</span>png
      </NavLink>
      <div className="flex gap-6 sm:gap-10">
        <NavLink to="/galerie" className={link}>galerie</NavLink>
        <NavLink to="/a-propos" className={link}>à propos</NavLink>
      </div>
    </nav>
  )
}

// La page de premier niveau (accueil, galerie, à propos).
// Ouvrir une photo (/galerie/palavas) ne change pas de page.
const section = (pathname) => pathname.split('/')[1] || 'accueil'

// C'est le site qui décide où se placer (et non le navigateur), pour que
// fermer une photo ramène doucement à elle dans la galerie.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

function ScrollTop() {
  const { pathname } = useLocation()
  const top = section(pathname)
  useEffect(() => { window.scrollTo(0, 0) }, [top])
  return null
}

function App() {
  const location = useLocation()
  return (
    <div className="grain min-h-screen">
      <ScrollTop />
      <Nav />
      <div key={section(location.pathname)} className="page-fade">
        <Routes location={location}>
          <Route path="/" element={<Landing />} />
          <Route path="/galerie/:slug?" element={<Gallery />} />
          <Route path="/a-propos" element={<About />} />
        </Routes>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
