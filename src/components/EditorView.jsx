import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BrandIcon, GraphIcon } from './Icons'
import Toolbar from './Toolbar'
import TopNav from './TopNav'
import { navRound } from './ui'
import { escapeHtml, findBacklinks } from '../lib/utils'

const checkItemHtml = (text) =>
  '<div class="check-item"><input type="checkbox" contenteditable="false"><span>' + (text || '<br>') + '</span></div>'

function placeCaretIn(el) {
  const r = document.createRange()
  r.selectNodeContents(el)
  r.collapse(true)
  const s = window.getSelection()
  s.removeAllRanges()
  s.addRange(r)
}

const pill = 'flex h-[52px] items-center rounded-full border border-white/40 bg-white/14 px-5 shadow-soft backdrop-blur-[14px] transition focus-within:border-white/85 focus-within:shadow-[var(--shadow-soft),0_0_0_3px_rgba(255,255,255,.12)]'
const pillLabel = 'mr-3 shrink-0 text-[10px] font-extrabold tracking-[.09em] text-white/65 uppercase'
const pillInput = 'w-full min-w-0 border-0 bg-transparent font-bold text-white outline-none placeholder:text-white/65'

/**
 * The note body is a contentEditable div managed imperatively (innerHTML is set once on mount),
 * so React never re-renders over the caret. The parent renders this with key={note.id}.
 */
export default function EditorView({ note, notes, onUpdate, onOpenNote, onGraph, onSettings, onMenu }) {
  const titleRef = useRef(null)
  const tagRef = useRef(null)
  const bodyRef = useRef(null)
  const fileRef = useRef(null)
  const [full, setFull] = useState(false)

  useLayoutEffect(() => { bodyRef.current.innerHTML = note.content }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const save = useCallback(() => {
    const body = bodyRef.current
    const img = body.querySelector('img')
    onUpdate(note.id, {
      title: titleRef.current.value.trim() || 'Untitled Note',
      tag: tagRef.current.value.trim(),
      content: body.innerHTML,
      image: img ? img.src : null,
    })
  }, [note.id, onUpdate])

  // Checklist checkboxes live inside injected HTML, so listen natively.
  useEffect(() => {
    const body = bodyRef.current
    const onChange = (e) => {
      const c = e.target
      if (c.type !== 'checkbox') return
      c.toggleAttribute('checked', c.checked)
      c.closest('.check-item')?.classList.toggle('done', c.checked)
      save()
    }
    body.addEventListener('change', onChange)
    return () => body.removeEventListener('change', onChange)
  }, [save])

  const exec = (cmd, arg = null) => { document.execCommand(cmd, false, arg); save() }

  const makeChecklist = () => {
    bodyRef.current.focus()
    const sel = window.getSelection()
    const txt = sel && !sel.isCollapsed && bodyRef.current.contains(sel.anchorNode) ? sel.toString() : ''
    const lines = txt.split(/\n+/).map((x) => x.trim()).filter(Boolean)
    document.execCommand('insertHTML', false, (lines.length ? lines : ['']).map((l) => checkItemHtml(l ? escapeHtml(l) : '')).join(''))
    save()
  }

  // Enter inside a checklist item: new item, or exit the list when the item is empty.
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return
    const s = window.getSelection()
    if (!s.anchorNode) return
    const el = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement
    const item = el && el.closest('.check-item')
    if (!item) return
    e.preventDefault()
    if (!item.textContent.trim()) {
      const d = document.createElement('div')
      d.innerHTML = '<br>'
      item.replaceWith(d)
      placeCaretIn(d)
    } else {
      item.insertAdjacentHTML('afterend', checkItemHtml(''))
      placeCaretIn(item.nextElementSibling.querySelector('span'))
    }
    save()
  }

  const onImagePicked = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (ev) => {
        bodyRef.current.focus()
        document.execCommand('insertImage', false, ev.target.result)
        save()
      }
      reader.readAsDataURL(file)
    }
    e.target.value = ''
  }

  const backlinks = useMemo(() => findBacklinks(note, notes), [note, notes])

  return (
    <div className={`absolute inset-0 h-full overflow-y-auto px-10 pt-[88px] pb-10 max-[800px]:px-4 max-[800px]:pt-[76px] max-[800px]:pb-6 max-[480px]:pt-[17px] ${full ? '!pt-6' : ''}`}>
      <TopNav fixed={full} onSettings={onSettings} onMenu={onMenu}>
        <button className={navRound} title="Graph view" aria-label="Graph view" onClick={onGraph}>
          <GraphIcon className="size-[19px]" />
        </button>
      </TopNav>

      <main className="relative z-[2] mx-auto w-[min(1180px,100%)]">
        <div className="mb-[18px] flex items-center gap-3">
          <div className="grid size-[38px] place-items-center rounded-xl border border-white/40 bg-white/14" aria-hidden="true">
            <BrandIcon className="size-5 text-white" />
          </div>
          <div className="max-[480px]:hidden">
            <strong className="block text-[15px]">Idea Graph</strong>
            <span className="mt-px block text-[11.5px] text-white/70">Write, connect, and explore your thinking</span>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-3 max-[800px]:gap-2">
          <label className={`${pill} flex-[2_1_340px] max-[800px]:basis-full`}>
            <span className={pillLabel}>Title</span>
            <input ref={titleRef} className={`${pillInput} text-base`} placeholder="Untitled note" aria-label="Note title" defaultValue={note.title} onInput={save} />
          </label>
          <label className={`${pill} flex-[1_1_220px]`}>
            <span className={pillLabel}>Tag</span>
            <input ref={tagRef} className={`${pillInput} text-sm`} placeholder="Add a tag" aria-label="Note tag" defaultValue={note.tag || ''} onInput={save} />
          </label>
        </div>

        <Toolbar onCommand={exec} onImage={() => fileRef.current.click()} onChecklist={makeChecklist} onFullscreen={() => setFull((f) => !f)} />

        <div
          className={`min-h-[360px] w-full overflow-y-auto rounded-panel border border-paper-edge bg-paper px-12 py-10 shadow-card max-[800px]:rounded-[18px] max-[800px]:px-[22px] max-[800px]:py-7 ${
            full ? 'h-[calc(100dvh-210px)] max-[800px]:h-auto max-[800px]:min-h-[75dvh]' : 'h-[calc(100dvh-300px)] max-[800px]:h-auto max-[800px]:min-h-[60dvh]'
          }`}
        >
          <div
            ref={bodyRef}
            className="editor-body min-h-[180px] text-base leading-[1.8] text-ink outline-none"
            contentEditable
            suppressContentEditableWarning
            data-placeholder="Start writing... Use [[Note Title]] to connect ideas"
            onInput={save}
            onKeyDown={onKeyDown}
          />
          <div className="mt-7 border-t border-dashed border-line pt-[18px]">
            <div className="mb-2.5 text-[11px] font-extrabold tracking-[.08em] text-ink-faint uppercase">Linked mentions</div>
            {backlinks.length === 0 ? (
              <>
                <span className="text-[13px] text-ink-faint">No linked mentions yet.</span>
                <div className="mt-2.5 rounded-[10px] bg-accent-tint px-3 py-2.5 text-[12.5px] leading-[1.6] text-ink-soft">
                  <b>How it works:</b> open another note and type{' '}
                  <code className="rounded-md bg-white px-1.5 py-px font-bold text-accent-deep">[[{note.title || 'a note title'}]]</code> (or{' '}
                  <code className="rounded-md bg-white px-1.5 py-px font-bold text-accent-deep">@{note.title || 'a note title'}</code>). That note will then appear here, and the two are connected in the graph.
                </div>
              </>
            ) : (
              backlinks.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onOpenNote(l.id)}
                  className="mr-2 mb-2 inline-flex cursor-pointer rounded-[9px] border-0 bg-accent-tint px-3 py-1.5 text-[13.5px] font-bold text-accent-deep hover:bg-[#e4d4fb]"
                >
                  {l.title}
                </button>
              ))
            )}
          </div>
        </div>
      </main>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onImagePicked} />
    </div>
  )
}
