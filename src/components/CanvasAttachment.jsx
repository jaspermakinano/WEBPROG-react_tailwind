import { useRef } from 'react'
import { HALF, formatBytes } from '../lib/utils'

export default function CanvasAttachment({ item, zoom, mode, onMove, onRemove }) {
  const s = useRef({ drag: false, sx: 0, sy: 0 })

  const down = (e) => {
    if (mode !== 'pan' || e.button > 0 || e.target.closest('button')) return
    s.current = { drag: true, sx: e.clientX - item.x * zoom, sy: e.clientY - item.y * zoom }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    e.stopPropagation()
  }
  const move = (e) => {
    if (s.current.drag) onMove(item.id, (e.clientX - s.current.sx) / zoom, (e.clientY - s.current.sy) / zoom)
  }
  const end = () => { s.current.drag = false }

  return (
    <div
      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none overflow-hidden rounded-[13px] border border-white/32 bg-[color-mix(in_srgb,var(--bg-deep)_85%,transparent)] shadow-soft select-none ${item.type === 'file' ? 'min-w-[210px] py-3.5 pr-[42px] pl-4 text-white' : ''}`}
      style={{ left: HALF + item.x, top: HALF + item.y }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {item.type === 'image' ? (
        <img className="block max-h-[180px] w-[220px] object-cover" alt={item.name || 'Canvas image'} src={item.data} draggable={false} />
      ) : (
        <>
          <strong className="block max-w-[170px] truncate text-[13px]">{item.name || 'Attached file'}</strong>
          <small className="mt-1 block text-white/60">{formatBytes(item.size || 0)}</small>
        </>
      )}
      <button
        title="Remove"
        aria-label="Remove attachment"
        onClick={(e) => { e.stopPropagation(); onRemove(item.id) }}
        className="absolute top-[7px] right-[7px] size-[26px] rounded-lg border-0 bg-[color-mix(in_srgb,var(--bg-deep)_70%,transparent)] text-base leading-none text-white hover:bg-danger-deep"
      >
        ×
      </button>
    </div>
  )
}
