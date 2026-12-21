import { useEffect, useRef, useState } from 'react'
import { ghost, sized, square, srcSet } from '../lib/cloudinary.js'

// Une photo qui ne se montre pas d'un coup :
// d'abord une ombre floue qui garde sa place, puis elle se révèle
// doucement, seulement quand on arrive jusqu'à elle.
export default function Photo({ photo, crop = false, sizes, delay = 0, onOpen, eager = false }) {
  const ref = useRef(null)
  const [near, setNear] = useState(eager)
  const [seen, setSeen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Commence à charger un peu avant que la photo arrive à l'écran…
    const loader = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setNear(true); loader.disconnect() } },
      { rootMargin: '800px 0px' }
    )
    // …mais ne la révèle que lorsqu'on la regarde vraiment.
    const revealer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setSeen(true); revealer.disconnect() } },
      { threshold: 0.12 }
    )
    loader.observe(el)
    revealer.observe(el)
    return () => { loader.disconnect(); revealer.disconnect() }
  }, [])

  const fn = crop ? square : sized
  const widths = crop ? [300, 500, 800] : [400, 700, 1000, 1400]
  const shown = seen && loaded

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={photo.title}
      data-slug={photo.slug}
      className={`photo-frame group ${crop ? 'aspect-square' : ''}`}
    >
      {/* ombre floue : réserve la place, laisse deviner */}
      <img
        src={ghost(photo.src)}
        alt=""
        aria-hidden="true"
        draggable="false"
        className={`photo-ghost ${crop ? 'absolute inset-0 h-full object-cover' : ''} ${seen ? 'is-seen' : ''} ${shown ? 'is-gone' : ''}`}
      />
      {near && (
        <img
          src={fn(photo.src, crop ? 500 : 1000)}
          srcSet={srcSet(fn, photo.src, widths)}
          sizes={sizes}
          alt={photo.title}
          decoding="async"
          draggable="false"
          onLoad={() => setLoaded(true)}
          style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
          className={`photo-img ${shown ? 'is-shown' : ''}`}
        />
      )}
      <span className="photo-caption">
        <span className="italic">{photo.title}</span>
      </span>
      <span className="absolute inset-0" />
    </button>
  )
}
