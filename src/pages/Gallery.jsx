import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { photos, sequences, indexOfSlug } from '../data/gallery.js'
import Photo from '../components/Photo.jsx'
import Lightbox from '../components/Lightbox.jsx'

// Nombre de colonnes sur ordinateur selon la largeur de l'écran.
function useColumns() {
  const get = () => (window.innerWidth >= 1024 ? 3 : 2)
  const [cols, setCols] = useState(get)
  useEffect(() => {
    const on = () => setCols(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return cols
}

// Mobile : une grande, puis deux carrées, puis deux carrées… pour donner du rythme.
function mobileRows(list) {
  const rows = []
  let i = 0
  let step = 0
  while (i < list.length) {
    const hero = step % 3 === 0 || i === list.length - 1
    if (hero) { rows.push([list[i]]); i += 1 } else { rows.push([list[i], list[i + 1]]); i += 2 }
    step += 1
  }
  return rows
}

// Le silence entre deux suites, comme entre deux passages d'un texte.
const Pause = () => (
  <div className="pause" aria-hidden="true">*</div>
)

export default function Gallery() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const cols = useColumns()
  const open = slug ? indexOfSlug(slug) : -1
  const last = useRef(null)

  // Lien inconnu (photo renommée ou retirée) : on revient simplement à la galerie.
  useEffect(() => {
    if (slug && open === -1) navigate('/galerie', { replace: true })
  }, [slug, open, navigate])

  const show = useCallback((i) => {
    navigate(`/galerie/${photos[i].slug}`, { state: { fromGrid: true } })
  }, [navigate])

  const step = useCallback((i) => {
    navigate(`/galerie/${photos[i].slug}`, { replace: true, state: { fromGrid: true } })
  }, [navigate])

  const close = useCallback(() => {
    if (location.state?.fromGrid) navigate(-1)
    else navigate('/galerie', { replace: true })
  }, [navigate, location.state])

  // En refermant, on retrouve dans la galerie la dernière photo regardée.
  useEffect(() => {
    if (open >= 0) { last.current = photos[open].slug; return }
    if (!last.current) return
    const el = [...document.querySelectorAll(`[data-slug="${last.current}"]`)].find((e) => e.offsetParent)
    last.current = null
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 60 || r.bottom > window.innerHeight) {
      window.scrollTo({ top: window.scrollY + r.top - (window.innerHeight - r.height) / 2, behavior: 'instant' })
    }
  }, [open])

  return (
    <main className="pt-20 sm:pt-32 pb-24 sm:pb-40" onContextMenu={(e) => e.preventDefault()}>
      {/* mobile */}
      <div className="sm:hidden">
        {sequences.map((seq, s) => (
          <section key={s}>
            {s > 0 && <Pause />}
            <div className="flex flex-col gap-[3px]">
              {mobileRows(seq).map((row, r) =>
                row.length === 1 ? (
                  <Photo
                    key={photos[row[0]].id}
                    photo={photos[row[0]]}
                    sizes="100vw"
                    eager={s === 0 && r < 2}
                    onOpen={() => show(row[0])}
                  />
                ) : (
                  <div key={photos[row[0]].id} className="grid grid-cols-2 gap-[3px]">
                    {row.map((i, k) => (
                      <Photo
                        key={photos[i].id}
                        photo={photos[i]}
                        crop
                        sizes="50vw"
                        delay={k * 140}
                        eager={s === 0 && r < 2}
                        onOpen={() => show(i)}
                      />
                    ))}
                  </div>
                )
              )}
            </div>
          </section>
        ))}
      </div>

      {/* ordinateur : chaque suite a ses colonnes, lues de gauche à droite */}
      <div className="hidden sm:block gallery-grid px-6 md:px-12 max-w-[1400px] mx-auto">
        {sequences.map((seq, s) => {
          const columns = Array.from({ length: cols }, () => [])
          seq.forEach((i, k) => columns[k % cols].push(i))
          return (
            <section key={s}>
              {s > 0 && <Pause />}
              <div className="flex gap-5 lg:gap-7 items-start">
                {columns.map((col, c) => (
                  <div key={c} className="flex-1 flex flex-col gap-5 lg:gap-7 min-w-0">
                    {col.map((i) => (
                      <Photo
                        key={photos[i].id}
                        photo={photos[i]}
                        sizes={cols === 3 ? '(min-width: 1400px) 440px, 31vw' : '46vw'}
                        delay={c * 160}
                        eager={s === 0 && seq.indexOf(i) < cols * 2}
                        onOpen={() => show(i)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-24 sm:mt-36 flex justify-center" aria-hidden="true">
        <span className="moon-dot" />
      </div>

      {open >= 0 && (
        <Lightbox photos={photos} index={open} onIndex={step} onClose={close} />
      )}
    </main>
  )
}
