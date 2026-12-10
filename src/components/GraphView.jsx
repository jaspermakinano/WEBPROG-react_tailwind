import { useEffect, useMemo, useRef, useState } from 'react'
import CanvasAttachment from './CanvasAttachment'
import GraphNode from './GraphNode'
import { EraserIcon, FolderIcon, PenIcon } from './Icons'
import TopNav from './TopNav'
import { graphTool, graphToolDanger, islandBar, navRound } from './ui'
import { useConfirm } from './ConfirmProvider'
import { useWindowSize } from '../hooks/useWindowSize'
import { HALF, clamp, computeLinks, eraseFrom } from '../lib/utils'

const MIN_ZOOM = 0.25
const MAX_ZOOM = 2.5

/** Pure zoom step that keeps the canvas point under (cx, cy) fixed on screen. */
function zoomAt(v, next, cx, cy) {
  next = clamp(next, MIN_ZOOM, MAX_ZOOM)
  const w = window.innerWidth, h = window.innerHeight
  const tx = v.panX - HALF * v.zoom + w / 2, ty = v.panY - HALF * v.zoom + h / 2
  const bx = (cx - tx) / v.zoom - HALF, by = (cy - ty) / v.zoom - HALF
  const ntx = v.panX - HALF * next + w / 2, nty = v.panY - HALF * next + h / 2
  return { zoom: next, panX: v.panX + cx - (ntx + (HALF + bx) * next), panY: v.panY + cy - (nty + (HALF + by) * next) }
}

const ctxItem = 'flex w-full items-center gap-[9px] border-0 border-b border-white/14 bg-transparent px-[15px] py-[11px] text-left text-[13.5px] font-bold text-white last:border-b-0 hover:bg-white/14'
const zoomBtn = 'grid size-9 place-items-center rounded-[10px] border-0 bg-white/9 text-[15px] font-bold text-white hover:bg-white/24'

export default function GraphView({ store, onBack, onSettings, onMenu, onOpenNote }) {
  const { notes, view, setView, drawings, setDrawings, attachments } = store
  const confirm = useConfirm()
  const win = useWindowSize()

  const [mode, setMode] = useState('pan') // 'pan' | 'draw' | 'erase'
  const [color, setColor] = useState('#f4e8ff')
  const [size, setSize] = useState(3)
  const [drag, setDrag] = useState(null) // { id, x, y } while a node is being dragged
  const [panning, setPanning] = useState(false)
  const [ctx, setCtx] = useState(null) // { x, y, pos }

  const vpRef = useRef(null)
  const menuRef = useRef(null)
  const imageInput = useRef(null)
  const fileInput = useRef(null)
  const attachPos = useRef(null)
  const it = useRef({}) // transient pointer interaction state
  const touches = useRef(new Map()) // pointers on the canvas, for pinch-zoom

  const { panX, panY, zoom } = view
  const tx = panX - HALF * zoom + win.w / 2
  const ty = panY - HALF * zoom + win.h / 2
  const toCanvas = (cx, cy) => ({ x: (cx - tx) / zoom - HALF, y: (cy - ty) / zoom - HALF })
  const eraseRadius = 8 + size * 2

  const links = useMemo(() => computeLinks(notes), [notes])
  const byId = useMemo(() => new Map(notes.map((n) => [n.id, n])), [notes])
  const posOf = (n) => (drag && drag.id === n.id ? drag : n)

  // Wheel needs a non-passive listener so we can preventDefault.
  useEffect(() => {
    const el = vpRef.current
    const onWheel = (e) => {
      e.preventDefault()
      setView((v) => ({ ...v, ...zoomAt(v, v.zoom * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX, e.clientY) }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [setView])

  // Close the context menu on any outside click.
  useEffect(() => {
    if (!ctx) return
    const onDoc = (e) => { if (!menuRef.current?.contains(e.target)) setCtx(null) }
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [ctx])

  const zoomBy = (factor) => setView((v) => ({ ...v, ...zoomAt(v, v.zoom * factor, window.innerWidth / 2, window.innerHeight / 2) }))
  const resetZoom = () => setView((v) => ({ ...v, ...zoomAt(v, 1, window.innerWidth / 2, window.innerHeight / 2) }))

  // ---- canvas pointer handling: pan / draw / erase ----
  const onPointerDown = (e) => {
    if (e.button !== 0) return
    try { vpRef.current.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    setCtx(null)
    const p = toCanvas(e.clientX, e.clientY)
    const s = it.current
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (touches.current.size > 1) {
      // A second finger means pinch: drop the stroke the first finger started.
      if (s.drawing) setDrawings((ds) => ds.slice(0, -1))
      it.current = { pinching: true }
      setPanning(false)
      return
    }
    if (mode === 'draw') {
      const d = { color, size, points: [p, { ...p }] }
      s.drawing = d
      setDrawings((ds) => [...ds, d])
    } else if (mode === 'erase') {
      s.erasing = true
      setDrawings((ds) => eraseFrom(ds, p, eraseRadius))
    } else {
      s.panning = true; s.sx = e.clientX - panX; s.sy = e.clientY - panY
      setPanning(true)
    }
  }
  const onPointerMove = (e) => {
    const s = it.current
    const t = touches.current
    if (s.pinching) {
      if (!t.has(e.pointerId) || t.size < 2) return
      const [a, b] = [...t.values()]
      t.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const [c, d] = [...t.values()]
      const factor = Math.hypot(c.x - d.x, c.y - d.y) / (Math.hypot(a.x - b.x, a.y - b.y) || 1)
      setView((v) => {
        const z = zoomAt(v, v.zoom * factor, (a.x + b.x) / 2, (a.y + b.y) / 2)
        return { ...v, ...z, panX: z.panX + (c.x + d.x - a.x - b.x) / 2, panY: z.panY + (c.y + d.y - a.y - b.y) / 2 }
      })
      return
    }
    if (s.drawing) {
      const p = toCanvas(e.clientX, e.clientY)
      const pts = s.drawing.points
      const last = pts[pts.length - 1]
      if (Math.hypot(p.x - last.x, p.y - last.y) > 1.5) {
        const next = { ...s.drawing, points: [...pts, p] }
        s.drawing = next
        setDrawings((ds) => [...ds.slice(0, -1), next])
      }
    } else if (s.erasing) {
      const p = toCanvas(e.clientX, e.clientY)
      setDrawings((ds) => eraseFrom(ds, p, eraseRadius))
    } else if (s.panning) {
      setView((v) => ({ ...v, panX: e.clientX - s.sx, panY: e.clientY - s.sy }))
    }
  }
  const onPointerUp = (e) => {
    touches.current.delete(e.pointerId)
    if (it.current.pinching && touches.current.size) return
    it.current = {}
    setPanning(false)
  }

  const onContextMenu = (e) => {
    e.preventDefault()
    setCtx({ x: e.clientX, y: e.clientY, pos: toCanvas(e.clientX, e.clientY) })
  }

  // ---- attachments ----
  const centerPos = () => toCanvas(win.w / 2, win.h / 2)
  const pick = (ref, pos) => { attachPos.current = pos; ref.current.click() }
  const onFilePicked = (e) => {
    store.addAttachment(e.target.files[0], attachPos.current || centerPos())
    e.target.value = ''
    attachPos.current = null
  }

  const clearDrawings = async () => {
    if (!drawings.length) return
    const ok = await confirm('Clear every stroke on this canvas? Use the Eraser instead if you only want to remove part of a drawing.', 'Clear all')
    if (ok) setDrawings([])
  }

  const cursor = mode === 'pan' ? (panning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-crosshair'

  return (
    <div className="graph-bg absolute inset-0">
      <TopNav onSettings={onSettings} onMenu={onMenu}>
        <button className={navRound} title="Back to note" aria-label="Back to note" onClick={onBack}>
          <FolderIcon className="size-[19px]" />
        </button>
      </TopNav>

      <div className={`${islandBar} absolute top-6 left-6 z-[60] flex max-w-[calc(100vw-48px)] flex-wrap items-center gap-1 p-2 max-[1100px]:top-auto max-[1100px]:right-3 max-[1100px]:bottom-[calc(12px+env(safe-area-inset-bottom))] max-[1100px]:left-3 max-[1100px]:max-w-none max-[1100px]:flex-nowrap max-[1100px]:overflow-x-auto max-[1100px]:*:shrink-0`} aria-label="Graph tools">
        <button className={graphTool(mode === 'pan')} title="Pan and select" onClick={() => setMode('pan')}><span className="text-[15px] leading-none">↖</span> Move</button>
        <button className={graphTool(mode === 'draw')} title="Draw over the canvas" onClick={() => setMode('draw')}><PenIcon className="size-4" /> Pen</button>
        <button className={graphTool(mode === 'erase')} title="Erase part of a drawing" onClick={() => setMode('erase')}><EraserIcon className="size-4" /> Eraser</button>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} title="Drawing color" className="size-[34px] rounded-[9px] border-0 bg-white/12 p-[3px]" />
        <input type="range" min="1" max="18" value={size} onChange={(e) => setSize(Number(e.target.value))} title="Brush / eraser size" className="w-[78px] accent-accent-soft" />
        <span className="mx-[3px] h-[26px] w-px bg-white/20" />
        <button className={graphTool()} title="Add a new note" onClick={() => { const p = centerPos(); store.createNote(p.x, p.y) }}>＋ Note</button>
        <button className={graphTool()} title="Add an image from your device" onClick={() => pick(imageInput, centerPos())}><span className="text-[15px] leading-none">🖼</span> Add image</button>
        <button className={graphTool()} title="Add any file from your device" onClick={() => pick(fileInput, centerPos())}><span className="text-[15px] leading-none">📎</span> Add file</button>
        <span className="mx-[3px] h-[26px] w-px bg-white/20" />
        <button className={graphToolDanger} title="Erase every stroke on this canvas" onClick={clearDrawings}><span className="text-[15px] leading-none">🗑</span> Clear all</button>
      </div>

      <div className="absolute top-[88px] left-6 z-[55] max-w-[260px] rounded-xl border border-white/18 bg-[color-mix(in_srgb,var(--bg-deep)_60%,transparent)] px-3 py-[9px] text-[11.5px] leading-normal text-white/82 max-[1100px]:hidden">
        Right-click anywhere for a quick menu · scroll to zoom · drag the empty canvas to pan
      </div>

      <div className={`${islandBar} absolute bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1.5 p-[7px] max-[1100px]:bottom-[calc(78px+env(safe-area-inset-bottom))]`} aria-label="Zoom controls">
        <button className={zoomBtn} title="Zoom out" onClick={() => zoomBy(1 / 1.15)}>−</button>
        <button className="h-9 min-w-16 rounded-[10px] border-0 bg-white/9 px-2 text-[12.5px] font-bold text-white hover:bg-white/24" title="Reset zoom" onClick={resetZoom}>{Math.round(zoom * 100)}%</button>
        <button className={zoomBtn} title="Zoom in" onClick={() => zoomBy(1.15)}>＋</button>
      </div>

      <input ref={imageInput} type="file" accept="image/*" className="hidden" onChange={onFilePicked} />
      <input ref={fileInput} type="file" className="hidden" onChange={onFilePicked} />

      <div
        ref={vpRef}
        className={`absolute inset-0 touch-none overflow-hidden ${cursor}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={onContextMenu}
      >
        <div className="absolute top-0 left-0 size-[20000px] origin-top-left" style={{ transform: `translate(${tx}px,${ty}px) scale(${zoom})` }}>
          <svg className="pointer-events-none absolute size-full overflow-visible">
            {links.map(([a, b]) => {
              const s = byId.get(a), t = byId.get(b)
              if (!s || !t) return null
              const sp = posOf(s), tp = posOf(t)
              return <line key={a + '-' + b} stroke="rgba(255,255,255,.4)" strokeWidth="1.6" x1={HALF + sp.x} y1={HALF + sp.y} x2={HALF + tp.x} y2={HALF + tp.y} />
            })}
          </svg>
          <svg className="pointer-events-none absolute z-[2] size-full overflow-visible">
            {drawings.map((d, i) =>
              d.points && d.points.length >= 2 ? (
                <path
                  key={i}
                  fill="none" strokeLinecap="round" strokeLinejoin="round"
                  stroke={d.color || '#f4e8ff'} strokeWidth={d.size || 3}
                  d={d.points.map((p, j) => (j ? 'L' : 'M') + (HALF + p.x) + ' ' + (HALF + p.y)).join(' ')}
                />
              ) : null,
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 z-[3]">
            {attachments.map((a) => (
              <CanvasAttachment key={a.id} item={a} zoom={zoom} mode={mode} onMove={store.moveAttachment} onRemove={store.removeAttachment} />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-0 z-[4]">
            {notes.map((n) => {
              const p = posOf(n)
              return (
                <GraphNode
                  key={n.id} note={n} x={p.x} y={p.y} zoom={zoom} mode={mode}
                  onDrag={(id, x, y) => setDrag({ id, x, y })}
                  onDragEnd={(id, x, y) => { store.updateNote(id, { x, y }); setDrag(null) }}
                  onOpen={onOpenNote}
                />
              )
            })}
          </div>
        </div>
      </div>

      {ctx && (
        <div ref={menuRef} className="fixed z-[80] min-w-[190px] overflow-hidden rounded-[14px] border border-white/24 bg-bg-deep shadow-deep" style={{ left: Math.min(ctx.x, win.w - 200), top: Math.min(ctx.y, win.h - 140) }}>
          <button className={ctxItem} onClick={() => { store.createNote(ctx.pos.x, ctx.pos.y); setCtx(null) }}>🗒 New note</button>
          <button className={ctxItem} onClick={() => { setCtx(null); pick(imageInput, ctx.pos) }}>🖼 Add image here</button>
          <button className={ctxItem} onClick={() => { setCtx(null); pick(fileInput, ctx.pos) }}>📎 Add file here</button>
        </div>
      )}
    </div>
  )
}
