const KEY = 'ideaGraph.v2'
export const REMEMBER_KEY = 'ideaGraph.remember'
export const SETTINGS_KEY = 'ideaGraph.settings'

export function readJSON(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') } catch { return null }
}
export function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch (err) { console.warn('Idea Graph could not save locally.', err) }
}

export function loadState() {
  const s = readJSON(KEY)
  const notes = s && Array.isArray(s.notes) ? s.notes : []
  const attachments = s && Array.isArray(s.attachments) ? s.attachments : []
  return {
    notes,
    activeId: s?.activeId ?? null,
    idCounter: Number(s?.idCounter) || notes.reduce((m, n) => Math.max(m, Number(n.id) || 0), 0),
    view: { panX: Number(s?.panX) || 0, panY: Number(s?.panY) || 0, zoom: Number(s?.zoom) || 1 },
    drawings: s && Array.isArray(s.drawings) ? s.drawings : [],
    attachments,
    attachmentCounter: Number(s?.attachmentCounter) || attachments.length,
  }
}

export function saveState(snapshot) { writeJSON(KEY, snapshot) }
