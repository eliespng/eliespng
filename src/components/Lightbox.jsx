import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ghost, sized, srcSet } from '../lib/cloudinary.js'

const WIDTHS = [800, 1200, 1600, 2000]
// sur ordinateur la photo tient dans la hauteur de l'écran : inutile de charger plus grand
const SIZES = '(orientation: landscape) 80vh, 100vw'
const full = (src) => sized(src, 1600)
const fullSet = (src) => srcSet(sized, src, WIDTHS)

export default function Lightbox({ photos, index, onClose, onIndex }) {
  const [closing, setClosing] = useState(false)
  const [current, setCurrent] = useState(index)
  const [ready, setReady] = useState(false)
  const touch = useRef(null)
  const n = photos.length

  // Change de photo en fondu : l'ancienne s'efface, la nouvelle se pose.
  useEffect(() => {
    if (index === current) return
    setReady(false)
    const t = setTimeout(() => setCurrent(index), 220)
    return () => clearTimeout(t)
  }, [index, current])

  // Prépare les voisines pour que la suivante arrive sans attente.
  useEffect(() => {
    ;[1, -1, 2].forEach((d) => {
      const img = new Image()
      img.sizes = SIZES
      img.srcset = fullSet(photos[(current + d + n) % n].src)
    })
  }, [current, photos, n])

  const close = useCallback(() => {
    setClosing(true)
    setTimeout(onClose, 450)
  }, [onClose])
  const next = useCallback(() => onIndex((index + 1) % n), [index, n, onIndex])
  const prev = useCallback(() => onIndex((index - 1 + n) % n), [index, n, onIndex])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [close, next, prev])

  const onTouchStart = (e) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = (e) => {
    if (!touch.current) return
    const dx = touch.current.x - e.changedTouches[0].clientX
    const dy = touch.current.y - e.changedTouches[0].clientY
    touch.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx > 0 ? next() : prev())
    else if (dy < -80) close() // glisser vers le bas pour fermer
  }

  const p = photos[current]

  // Affichée directement dans la page, au-dessus du menu et de tout le reste.
  return createPortal(
    <div
      className={`lightbox ${closing ? 'is-closing' : ''}`}
      onClick={close}
      onContextMenu={(e) => e.preventDefault()}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
    >
      <figure className="flex flex-col items-center justify-center w-full h-full px-0 sm:px-16 py-16 sm:py-14">
        <div className="lightbox-stage">
          {/* l'aperçu flou s'affiche tout de suite, la photo se pose dessus */}
          <img
            key={`g${p.id}`}
            src={ghost(p.src)}
            alt=""
            aria-hidden="true"
            draggable="false"
            className={`lightbox-ghost photo ${ready ? 'is-gone' : ''}`}
          />
        <img
          key={p.id}
          src={full(p.src)}
          srcSet={fullSet(p.src)}
          sizes={SIZES}
          alt={p.title}
          draggable="false"
          onLoad={() => setReady(true)}
          className={`lightbox-img photo ${ready ? 'is-ready' : ''}`}
        />
        </div>
        <figcaption className={`lightbox-caption ${ready ? 'is-ready' : ''}`}>
          <span className="italic">{p.title}</span>
          {p.date && <span className="opacity-40"> · {p.date}</span>}
        </figcaption>
      </figure>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); prev() }}
        className="lightbox-zone left-0"
        aria-label="photo précédente"
      >
        <span>précédente</span>
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); next() }}
        className="lightbox-zone right-0 justify-end"
        aria-label="photo suivante"
      >
        <span>suivante</span>
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); close() }}
        className="absolute top-5 right-5 sm:top-7 sm:right-8 z-10 text-xs sm:text-sm tracking-wide opacity-50 hover:opacity-100 transition-opacity duration-500"
      >
        fermer
      </button>
      <span className="absolute top-5 left-5 sm:top-7 sm:left-8 text-[11px] sm:text-xs tracking-[0.2em] opacity-30 tabular-nums">
        {String(current + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
      </span>
    </div>,
    document.body
  )
}
