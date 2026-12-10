import { useRef } from 'react'
import { HALF } from '../lib/utils'

/**
 * A draggable note dot. While dragging, position is reported through onDrag (kept in GraphView
 * state) and committed once on release; a double tap/click opens the note.
 */
export default function GraphNode({ note, x, y, zoom, mode, onDrag, onDragEnd, onOpen }) {
  const s = useRef({ dragging: false, moved: false, sx: 0, sy: 0, downX: 0, downY: 0, lastTap: 0, last: null })

  const down = (e) => {
    if (mode !== 'pan' || e.button > 0) return
    const st = s.current
    st.dragging = true; st.moved = false; st.last = null
    st.downX = e.clientX; st.downY = e.clientY
    st.sx = e.clientX - note.x * zoom; st.sy = e.clientY - note.y * zoom
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    e.stopPropagation()
  }
  const move = (e) => {
    const st = s.current
    if (!st.dragging) return
    if (Math.hypot(e.clientX - st.downX, e.clientY - st.downY) > 4) st.moved = true
    if (!st.moved) return
    st.last = { x: (e.clientX - st.sx) / zoom, y: (e.clientY - st.sy) / zoom }
    onDrag(note.id, st.last.x, st.last.y)
  }
  const end = (e) => {
    const st = s.current
    if (!st.dragging) return
    st.dragging = false
    if (st.moved) { if (st.last) onDragEnd(note.id, st.last.x, st.last.y); return }
    const now = Date.now()
    if (e.type === 'pointerup' && now - st.lastTap < 400) { st.lastTap = 0; onOpen(note.id) } else st.lastTap = now
  }

  return (
    <div
      className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none ${note.image ? 'z-[6]' : ''}`}
      style={{ left: HALF + x, top: HALF + y }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="size-3.5 rounded-full border-2 border-white/85 bg-accent-soft shadow-[0_0_12px_rgba(173,138,239,.7)] group-hover:scale-[1.35]" />
      <div className="absolute top-1/2 left-[22px] -translate-y-1/2 rounded-lg border border-white/18 bg-[color-mix(in_srgb,var(--bg-deep)_60%,transparent)] px-2.5 py-[5px] text-[13px] font-bold whitespace-nowrap text-white">
        {note.title}
      </div>
      {note.image && (
        <div className="pointer-events-none absolute top-[26px] left-5 h-[104px] w-[150px] overflow-hidden rounded-xl border-2 border-white/60 bg-[color-mix(in_srgb,var(--bg-mid)_50%,transparent)] shadow-soft after:absolute after:bottom-1.5 after:left-[7px] after:rounded-md after:bg-[color-mix(in_srgb,var(--bg-deep)_75%,transparent)] after:px-[7px] after:py-[3px] after:text-[9px] after:leading-[1.1] after:font-bold after:text-white after:content-['Attached_image']">
          <img className="block size-full object-cover" src={note.image} alt={`${note.title} attached image`} draggable={false} />
        </div>
      )}
    </div>
  )
}
