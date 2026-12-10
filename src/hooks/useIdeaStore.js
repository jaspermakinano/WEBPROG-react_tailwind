import { useEffect, useRef, useState } from 'react'
import { loadState, saveState } from '../lib/storage'
import { todayTag } from '../lib/utils'

const SEED_OVERVIEW =
  "Notes become nodes you can drag around in 2D space. Try attaching an image, or switch to the Pen tool to sketch.<br><br><b>How linked mentions work:</b> in any note, type another note's exact title inside double square brackets (like [[Graph Overview]]) or after an @ sign. The two notes get joined by a line in this graph, and the mentioned note lists yours under \"Linked mentions\" at the bottom of its page. Example: \"Project Setup\" mentions this note, so it shows up below."

/** All persisted app data: notes, canvas view, drawings, attachments. */
export function useIdeaStore() {
  const [saved] = useState(loadState)
  const [notes, setNotes] = useState(saved.notes)
  const [activeId, setActiveId] = useState(saved.activeId)
  const [view, setView] = useState(saved.view) // { panX, panY, zoom }
  const [drawings, setDrawings] = useState(saved.drawings)
  const [attachments, setAttachments] = useState(saved.attachments)
  const counters = useRef({ note: saved.idCounter, attachment: saved.attachmentCounter })

  // ---- persistence (debounced, flushed on unload) ----
  const latest = useRef(null)
  latest.current = {
    notes, activeId, idCounter: counters.current.note, ...view,
    drawings, attachments, attachmentCounter: counters.current.attachment,
  }
  useEffect(() => {
    const t = setTimeout(() => saveState(latest.current), 250)
    return () => clearTimeout(t)
  }, [notes, activeId, view, drawings, attachments])
  useEffect(() => {
    const flush = () => saveState(latest.current)
    window.addEventListener('beforeunload', flush)
    return () => window.removeEventListener('beforeunload', flush)
  }, [])

  // ---- notes ----
  /** Returns the id of the note to open first. Seeds two example notes on first run. */
  const ensureSeeded = () => {
    if (notes.length) return notes[0].id
    const a = { id: ++counters.current.note, title: 'Project Setup', tag: todayTag(), content: 'Initial notes for setting up the workspace. See [[Graph Overview]] for details.', image: null, x: -140, y: -40 }
    const b = { id: ++counters.current.note, title: 'Graph Overview', tag: 'Reference', content: SEED_OVERVIEW, image: null, x: 140, y: 70 }
    setNotes([a, b])
    return a.id
  }

  const createNote = (x, y) => {
    const id = ++counters.current.note
    const note = {
      id, title: 'Untitled ' + id, tag: '', content: '', image: null,
      x: typeof x === 'number' ? x : Math.random() * 300 - 150,
      y: typeof y === 'number' ? y : Math.random() * 300 - 150,
    }
    setNotes((ns) => [...ns, note])
    return note
  }

  const updateNote = (id, patch) => setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...patch } : n)))

  const deleteNote = (id) => {
    const rest = notes.filter((n) => n.id !== id)
    setNotes(rest)
    if (activeId === id) setActiveId(rest.length ? rest[0].id : null)
  }

  // ---- attachments ----
  const addAttachment = (file, pos) => {
    if (!file) return
    const item = {
      id: ++counters.current.attachment,
      type: file.type.startsWith('image/') ? 'image' : 'file',
      name: file.name, size: file.size, x: pos.x, y: pos.y,
    }
    if (item.type === 'image') {
      const reader = new FileReader()
      reader.onload = (e) => setAttachments((a) => [...a, { ...item, data: e.target.result }])
      reader.readAsDataURL(file)
    } else {
      setAttachments((a) => [...a, item])
    }
  }
  const moveAttachment = (id, x, y) => setAttachments((a) => a.map((it) => (it.id === id ? { ...it, x, y } : it)))
  const removeAttachment = (id) => setAttachments((a) => a.filter((it) => it.id !== id))

  return {
    notes, activeId, setActiveId, view, setView, drawings, setDrawings, attachments,
    ensureSeeded, createNote, updateNote, deleteNote,
    addAttachment, moveAttachment, removeAttachment,
  }
}
