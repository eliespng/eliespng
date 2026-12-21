import { useEffect, useState } from 'react'
import { photos } from '../data/photos.js'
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
    if (hero) { rows.push([i]); i += 1 } else { rows.push([i, i + 1]); i += 2 }
    step += 1
  }
  return rows
}

export default function Gallery() {
  const [open, setOpen] = useState(null)
  const cols = useColumns()

  // Ordinateur : les photos sont réparties de gauche à droite,
  // pour qu'elles apparaissent dans l'ordre où on les lit.
  const columns = Array.from({ length: cols }, () => [])
  photos.forEach((p, i) => columns[i % cols].push(i))

  return (
    <main className="page pt-20 sm:pt-32 pb-24 sm:pb-40" onContextMenu={(e) => e.preventDefault()}>
      {/* mobile */}
      <div className="sm:hidden flex flex-col gap-[3px]">
        {mobileRows(photos).map((row, r) =>
          row.length === 1 ? (
            <Photo
              key={photos[row[0]].id}
              photo={photos[row[0]]}
              sizes="100vw"
              eager={r < 2}
              onOpen={() => setOpen(row[0])}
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
                  eager={r < 2}
                  onOpen={() => setOpen(i)}
                />
              ))}
            </div>
          )
        )}
      </div>

      {/* ordinateur */}
      <div className="hidden sm:flex gallery-grid gap-5 lg:gap-7 px-6 md:px-12 max-w-[1400px] mx-auto items-start">
        {columns.map((col, c) => (
          <div key={c} className="flex-1 flex flex-col gap-5 lg:gap-7 min-w-0">
            {col.map((i) => (
              <Photo
                key={photos[i].id}
                photo={photos[i]}
                sizes={cols === 3 ? '(min-width: 1400px) 440px, 31vw' : '46vw'}
                delay={c * 160}
                eager={i < cols * 2}
                onOpen={() => setOpen(i)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="mt-24 sm:mt-36 flex justify-center" aria-hidden="true">
        <span className="moon-dot" />
      </div>

      {open !== null && (
        <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </main>
  )
}
