import { useState } from 'react'

export default function VaultPanel({ notes, activeId, accountLabel, onSelect, onDelete, onNew, onLogout, onClose }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const filtered = notes.filter((n) => !q || (n.title || '').toLowerCase().includes(q) || (n.tag || '').toLowerCase().includes(q))

  return (
    <>
      <div className="fixed inset-0 z-90 bg-[color-mix(in_srgb,var(--bg-deep)_45%,transparent)]" onClick={onClose} />
      <aside className="fixed top-0 right-0 z-[91] flex h-full w-[340px] animate-slide-in flex-col gap-3.5 border-l border-white/40 bg-[color-mix(in_srgb,var(--bg-deep)_92%,transparent)] px-[22px] py-[26px] shadow-[-20px_0_50px_rgba(18,7,42,.5)] backdrop-blur-[24px] max-[800px]:w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">My Vault</h2>
            <p className="mt-0.5 text-[11.5px] text-white/60">{accountLabel}</p>
          </div>
          <button className="size-[30px] rounded-full border-0 bg-white/14 text-base text-white hover:bg-white/26" onClick={onClose} aria-label="Close menu">&times;</button>
        </div>

        <input
          autoFocus={window.matchMedia('(pointer: fine)').matches}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes and tags"
          className="rounded-full border border-white/24 bg-white/10 px-4 py-2.5 text-[13px] text-white outline-none placeholder:text-white/55 focus:border-white/60"
        />
        <button onClick={onNew} className="rounded-full border-0 bg-[linear-gradient(135deg,var(--bg-glow-soft),var(--bg-glow))] p-3 text-[13.5px] font-bold text-white shadow-[0_10px_22px_rgba(20,8,48,.3)] hover:brightness-110">
          + New Note
        </button>

        <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-2 py-5 text-center text-[12.5px] text-white/55">
              {notes.length ? `No notes match "${query.trim()}".` : 'No notes yet — create your first one above.'}
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => onSelect(n.id)}
                className={`flex cursor-pointer items-center justify-between rounded-[11px] border p-[11px_12px] hover:border-white/14 hover:bg-white/10 ${n.id === activeId ? 'border-white/24 bg-white/18' : 'border-transparent'}`}
              >
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-bold">{n.title}</div>
                  <div className="mt-0.5 text-[11px] text-white/60">{n.tag || 'Knowledge note'}</div>
                </div>
                <button
                  title="Delete note"
                  aria-label={`Delete ${n.title}`}
                  onClick={(e) => { e.stopPropagation(); onDelete(n.id) }}
                  className="border-0 bg-transparent px-3 py-2 text-lg text-white/55 hover:text-danger"
                >
                  &times;
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-auto border-t border-white/14 pt-3.5">
          <button onClick={onLogout} className="flex w-full items-center justify-center gap-[7px] rounded-full border border-danger/40 bg-danger/18 p-[11px] text-[13.5px] font-bold text-[#ffd7de] hover:bg-danger/30">
            ⏻ Log out
          </button>
        </div>
      </aside>
    </>
  )
}
