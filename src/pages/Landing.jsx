import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { photos } from '../data/gallery.js'
import { sized, square, srcSet } from '../lib/cloudinary.js'

const NAME = 'elies'

export default function Landing() {
  const navigate = useNavigate()
  const [start, setStart] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    // On attend que la police soit prête, pour que rien ne saute à l'écran.
    let done = false
    const go = () => { if (!done) { done = true; setStart(true) } }
    document.fonts?.ready.then(go)
    const t = setTimeout(go, 900)

    // Pendant qu'on regarde l'accueil, on prépare en silence les premières photos.
    const warm = setTimeout(() => {
      const mobile = window.innerWidth < 640
      photos.slice(0, 6).forEach((p, i) => {
        const img = new Image()
        // mêmes tailles que la galerie, pour que le navigateur réutilise ces images
        if (mobile && i !== 0 && i !== 5) {
          img.sizes = '50vw'
          img.srcset = srcSet(square, p.src, [300, 500, 800])
        } else {
          img.sizes = mobile ? '100vw' : window.innerWidth >= 1024 ? '(min-width: 1400px) 440px, 31vw' : '46vw'
          img.srcset = srcSet(sized, p.src, [400, 700, 1000, 1400])
        }
      })
    }, 1200)
    return () => { clearTimeout(t); clearTimeout(warm) }
  }, [])

  const enter = (e) => {
    e.preventDefault()
    if (leaving) return
    setLeaving(true)
    setTimeout(() => navigate('/galerie'), 1100)
  }

  return (
    <main className={`landing ${start ? 'is-started' : ''} ${leaving ? 'is-leaving' : ''}`}>
      <div className="flex flex-col items-center">
        <h1 className="landing-title" aria-label="elies.png">
          {NAME.split('').map((c, i) => (
            <span key={i} className="landing-letter" style={{ animationDelay: `${300 + i * 140}ms` }}>
              {c}
            </span>
          ))}
          <span className="landing-letter landing-dot" style={{ animationDelay: '1350ms' }}>.</span>
          {'png'.split('').map((c, i) => (
            <span key={`p${i}`} className="landing-letter" style={{ animationDelay: `${1650 + i * 120}ms` }}>
              {c}
            </span>
          ))}
        </h1>

        <p className="landing-sub">fragments de vie</p>

        <a href="/galerie" onClick={enter} className="landing-enter">
          entrer
          <span className="landing-line" />
        </a>
      </div>
    </main>
  )
}
