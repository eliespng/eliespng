// Lit photos.js et prépare tout le reste automatiquement :
// la liste des photos, les suites, et un lien pour chaque photo.
// Tu n'as rien à modifier ici.
import { photos as entries } from './photos.js'

const slugify = (s) =>
  String(s || 'photo')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' et ')
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'photo'

const isPhoto = (e) => e && typeof e === 'object' && e.src

export const photos = entries.filter(isPhoto)

// Deux photos au même titre ? on ajoute leur numéro pour les distinguer.
const count = {}
photos.forEach((p) => { const s = slugify(p.title); count[s] = (count[s] || 0) + 1 })
photos.forEach((p) => {
  const s = slugify(p.title)
  p.slug = count[s] > 1 ? `${s}-${p.id}` : s
})

// Les suites : des groupes d'index, séparés par les '*' de photos.js.
export const sequences = []
let current = []
let i = 0
entries.forEach((e) => {
  if (isPhoto(e)) { current.push(i); i += 1 }
  else if (current.length) { sequences.push(current); current = [] }
})
if (current.length) sequences.push(current)

export const indexOfSlug = (slug) => photos.findIndex((p) => p.slug === slug)
