export const HALF = 10000 // the canvas is 20000×20000, origin at its center

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Cache stripped text per note so typing in one note doesn't re-strip every other note.
const plainCache = new Map()
export function plainText(note) {
  const hit = plainCache.get(note.id)
  if (hit && hit.content === note.content) return hit.plain
  const plain = note.content.replace(/<[^>]*>?/gm, '')
  plainCache.set(note.id, { content: note.content, plain })
  return plain
}

/** Matches "@Title" or "[[Title]]" */
export const mentionRe = (title) =>
  new RegExp('(@|\\[\\[)' + escapeRe(title) + '(\\]\\]|\\b)', 'i')

export function findBacklinks(note, notes) {
  const re = mentionRe(note.title)
  return notes.filter((n) => n.id !== note.id && re.test(plainText(n)))
}

/** [sourceId, targetId] pairs, where source mentions target */
export function computeLinks(notes) {
  const out = []
  notes.forEach((source) => {
    const plain = plainText(source)
    notes.forEach((target) => {
      if (source.id !== target.id && mentionRe(target.title).test(plain)) out.push([source.id, target.id])
    })
  })
  return out
}

export function formatBytes(v) {
  if (!v) return 'File attachment'
  const units = ['B', 'KB', 'MB']
  let i = 0
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++ }
  return v.toFixed(i ? 1 : 0) + ' ' + units[i]
}

export function todayTag() {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const d = new Date()
  return months[d.getMonth()] + ' ' + d.getDate()
}

/** Lighten (f>0) or darken (f<0) a #rrggbb color */
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16)
  const target = f < 0 ? 0 : 255
  const a = Math.abs(f)
  return '#' + [n >> 16, (n >> 8) & 255, n & 255]
    .map((c) => Math.round(c + (target - c) * a).toString(16).padStart(2, '0'))
    .join('')
}

/** Remove the parts of strokes that fall inside the eraser circle. Returns the same array if nothing changed. */
export function eraseFrom(drawings, pos, radius) {
  let changed = false
  const next = []
  drawings.forEach((d) => {
    if (!d.points || d.points.length < 2) { next.push(d); return }
    const hit = d.points.some((p) => Math.hypot(p.x - pos.x, p.y - pos.y) <= radius)
    if (!hit) { next.push(d); return }
    changed = true
    let run = []
    d.points.forEach((p) => {
      if (Math.hypot(p.x - pos.x, p.y - pos.y) > radius) run.push(p)
      else {
        if (run.length > 1) next.push({ color: d.color, size: d.size, points: run })
        run = []
      }
    })
    if (run.length > 1) next.push({ color: d.color, size: d.size, points: run })
  })
  return changed ? next : drawings
}
