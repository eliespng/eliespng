// Transforme une URL Cloudinary (avec ou sans réglages déjà présents)
// pour demander la bonne taille d'image au bon moment.
// Tu n'as rien à changer ici : continue simplement à coller tes liens dans photos.js.

const RE = /\/upload\/(?:[^/]+\/)*?(v\d+\/)/

export function cld(src, transform) {
  if (!src || !src.includes('/upload/')) return src
  if (RE.test(src)) return src.replace(RE, `/upload/${transform}/$1`)
  return src.replace('/upload/', `/upload/${transform}/`)
}

// Aperçu minuscule et flou (moins de 1 Ko) : sert à réserver la place
// et à laisser deviner la photo avant qu'elle n'apparaisse.
export const ghost = (src) => cld(src, 'f_auto,q_1,w_32,e_blur:300')

// Image à largeur libre (format d'origine conservé).
export const sized = (src, w) => cld(src, `f_auto,q_auto,c_limit,w_${w}`)

// Image recadrée en carré, centrée automatiquement sur le sujet.
export const square = (src, w) => cld(src, `f_auto,q_auto,c_fill,ar_1:1,g_auto,w_${w}`)

export const srcSet = (fn, src, widths) => widths.map((w) => `${fn(src, w)} ${w}w`).join(', ')
