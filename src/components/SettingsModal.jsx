import { useEffect } from 'react'
import { DEFAULT_CUSTOM, FONTS, THEMES } from '../lib/settings'
import { confirmBtn } from './ui'

const label = 'mt-4 mb-2 text-[11px] font-extrabold tracking-[.08em] text-white/65 uppercase'

export default function SettingsModal({ api, onClose }) {
  const { settings, setTheme, setCustom, setFont, reset } = api

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[998] flex items-center justify-center bg-[color-mix(in_srgb,var(--bg-deep)_60%,transparent)]" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label="Settings" className="max-h-[90vh] w-[min(420px,calc(100vw-32px))] overflow-auto rounded-[20px] border border-white/24 bg-bg-deep p-6 text-white shadow-deep">
        <h2 className="text-lg font-bold">Appearance</h2>

        <div className={label}>Theme</div>
        <div className="flex flex-wrap gap-2.5">
          {THEMES.map((t, i) => {
            const active = !settings.custom && settings.theme === i
            return (
              <button
                key={t.name}
                title={t.name}
                aria-label={`${t.name} theme`}
                onClick={() => setTheme(i)}
                className={`size-11 rounded-xl border-2 ${active ? 'border-white shadow-[inset_0_0_0_2px_#fff]' : 'border-transparent'}`}
                style={{ background: `linear-gradient(135deg,${t.d},${t.g})` }}
              />
            )
          })}
        </div>

        <div className={label}>Custom background color</div>
        <input type="color" aria-label="Custom background color" value={settings.custom || DEFAULT_CUSTOM} onChange={(e) => setCustom(e.target.value)} />

        <div className={label}>Font</div>
        <select aria-label="Font" value={settings.font} onChange={(e) => setFont(e.target.value)} className="w-full rounded-[10px] border border-white/24 bg-bg-mid px-3 py-2.5 text-white">
          {Object.keys(FONTS).map((f) => <option key={f} value={f}>{f}</option>)}
        </select>

        <div className="mt-[22px] flex justify-end gap-2.5">
          <button className={confirmBtn.cancel} onClick={reset}>Reset</button>
          <button className={confirmBtn.neutral} onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  )
}
