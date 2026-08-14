import { useState, useEffect, useCallback, useRef } from 'react'
import { photos } from '../data/photos.js'

export default function Gallery() {
  const [index, setIndex] = useState(null)
  const [loaded, setLoaded] = useState({})
  const touchStart = useRef(null)
  const open = (i) => setIndex(i)
  const close = () => setIndex(null)
  const prev = useCallback(() => setIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length)), [])
  const next = useCallback(() => setIndex((i) => (i === null ? null : (i + 1) % photos.length)), [])

  useEffect(() => {
    if (index === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, prev, next])

  useEffect(() => {
    if (index !== null) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [index])

  const blockSave = (e) => e.preventDefault()

  const handleImageLoad = (id) => {
    setLoaded((prev) => ({ ...prev, [id]: true }))
  }

  const handleTouchStart = (e) => {
    touchStart.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStart.current === null) return
    const diff = touchStart.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) next()
      else prev()
    }
    touchStart.current = null
  }

  return (
    <main className="pt-20 sm:pt-28 pb-12 sm:pb-16 px-3 sm:px-6 md:px-12 fade-in" onContextMenu={blockSave}>
      <div className="max-w-6xl mx-auto columns-2 sm:columns-2 md:columns-3 gap-2 sm:gap-4 space-y-2 sm:space-y-4">
        {photos.map((p, i) => (
          <button
            key={p.id}
            onClick={() => open(i)}
            className="group relative w-full break-inside-avoid overflow-hidden photo block"
            aria-label={p.title}
          >
            <img
              src={p.src}
              alt={p.title}
              loading="lazy"
              onLoad={() => handleImageLoad(p.id)}
              className={`w-full h-auto block transition-all duration-700 ease-in-out group-hover:scale-105 ${
                loaded[p.id] ? 'opacity-100' : 'opacity-0'
              }`}
              draggable="false"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-500 flex items-end p-3 sm:p-4">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <p className="text-xs sm:text-sm lowercase italic">{p.title}</p>
                <p className="text-[10px] sm:text-xs lowercase opacity-60">{p.date}</p>
              </div>
            </div>
            <div className="absolute inset-0" />
          </button>
        ))}
      </div>

      {index !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center fade-in"
          onClick={close}
          onContextMenu={blockSave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={photos[index].src}
            alt={photos[index].title}
            className="max-h-[80vh] sm:max-h-[85vh] max-w-[92vw] sm:max-w-[90vw] object-contain photo"
            draggable="false"
          />
          <div className="absolute inset-0" />
          {/* Desktop nav buttons */}
          <button
            onClick={(e) => { e.stopPropagation(); prev() }}
            className="hidden sm:block absolute left-6 top-1/2 -translate-y-1/2 text-sm lowercase opacity-60 hover:opacity-100 z-10"
          >← précédent</button>
          <button
            onClick={(e) => { e.stopPropagation(); next() }}
            className="hidden sm:block absolute right-6 top-1/2 -translate-y-1/2 text-sm lowercase opacity-60 hover:opacity-100 z-10"
          >suivant →</button>
          {/* Close button */}
          <button
            onClick={close}
            className="absolute top-4 right-4 sm:top-6 sm:right-8 text-xs sm:text-sm lowercase opacity-60 hover:opacity-100 z-10"
          >fermer</button>
          {/* Photo info */}
          <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 text-center z-10">
            <p className="text-xs sm:text-sm lowercase italic">{photos[index].title}</p>
            <p className="text-[10px] sm:text-xs lowercase opacity-60">{photos[index].date}</p>
          </div>
          {/* Mobile swipe hint */}
          <div className="sm:hidden absolute bottom-12 left-0 right-0 text-center z-10">
            <p className="text-[10px] lowercase opacity-30">← swipe →</p>
          </div>
        </div>
      )}
    </main>
  )
}
