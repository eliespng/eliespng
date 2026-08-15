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

  // Build editorial mobile layout: pattern of 1 full + 2 side-by-side
  const renderMobileLayout = () => {
    const elements = []
    let i = 0
    let pattern = 0
    while (i < photos.length) {
      if (pattern % 3 === 0 && i < photos.length) {
        // Full width hero
        elements.push(
          <div key={`full-${i}`} className="sm:hidden">
            {renderPhoto(photos[i], i, true)}
          </div>
        )
        i++
      } else if (i + 1 < photos.length) {
        // Two side by side
        elements.push(
          <div key={`pair-${i}`} className="sm:hidden grid grid-cols-2 gap-[3px]">
            {renderPhoto(photos[i], i, false)}
            {renderPhoto(photos[i + 1], i + 1, false)}
          </div>
        )
        i += 2
      } else {
        // Last odd photo full width
        elements.push(
          <div key={`full-${i}`} className="sm:hidden">
            {renderPhoto(photos[i], i, true)}
          </div>
        )
        i++
      }
      pattern++
    }
    return elements
  }

  const renderPhoto = (p, i, isHero) => (
    <button
      key={p.id}
      onClick={() => open(i)}
      className={`group relative w-full overflow-hidden photo block ${isHero ? '' : 'aspect-square'}`}
      aria-label={p.title}
    >
      <img
        src={p.src}
        alt={p.title}
        loading="lazy"
        onLoad={() => handleImageLoad(p.id)}
        className={`w-full h-full block object-cover transition-all duration-700 ease-in-out group-hover:scale-105 ${
          loaded[p.id] ? 'opacity-100' : 'opacity-0'
        } ${isHero ? '' : 'absolute inset-0'}`}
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
  )

  return (
    <main className="pt-16 sm:pt-28 pb-12 sm:pb-16 fade-in" onContextMenu={blockSave}>
      {/* Mobile: editorial layout */}
      <div className="sm:hidden flex flex-col gap-[3px]">
        {renderMobileLayout()}
      </div>

      {/* Desktop: masonry */}
      <div className="hidden sm:block px-6 md:px-12">
        <div className="max-w-6xl mx-auto columns-2 md:columns-3 gap-4 space-y-4">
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
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-500 flex items-end p-4">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <p className="text-sm lowercase italic">{p.title}</p>
                  <p className="text-xs lowercase opacity-60">{p.date}</p>
                </div>
              </div>
              <div className="absolute inset-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {index !== null && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center fade-in"
          onClick={close}
          onContextMenu={blockSave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={photos[index].src}
            alt={photos[index].title}
            className="max-h-[82vh] sm:max-h-[85vh] max-w-[100vw] sm:max-w-[90vw] object-contain photo"
            draggable="false"
          />
          <div className="absolute inset-0" />
          <button
            onClick={(e) => { e.stopPropagation(); prev() }}
            className="hidden sm:block absolute left-6 top-1/2 -translate-y-1/2 text-sm lowercase opacity-60 hover:opacity-100 z-10"
          >← précédent</button>
          <button
            onClick={(e) => { e.stopPropagation(); next() }}
            className="hidden sm:block absolute right-6 top-1/2 -translate-y-1/2 text-sm lowercase opacity-60 hover:opacity-100 z-10"
          >suivant →</button>
          <button
            onClick={(e) => { e.stopPropagation(); close() }}
            className="absolute top-4 right-4 sm:top-6 sm:right-8 text-xs sm:text-sm lowercase opacity-60 hover:opacity-100 z-10"
          >fermer</button>
          <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 text-center z-10">
            <p className="text-xs sm:text-sm lowercase italic">{photos[index].title}</p>
            <p className="text-[10px] sm:text-xs lowercase opacity-40 mt-0.5">{photos[index].date}</p>
            <p className="sm:hidden text-[9px] lowercase opacity-20 mt-2">← swipe →</p>
          </div>
        </div>
      )}
    </main>
  )
}
