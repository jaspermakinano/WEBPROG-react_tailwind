import { useLayoutEffect, useState } from 'react'
import { DEFAULT_SETTINGS, FONTS, THEMES } from '../lib/settings'
import { SETTINGS_KEY, readJSON, writeJSON } from '../lib/storage'
import { shade } from '../lib/utils'

export function useSettings() {
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...(readJSON(SETTINGS_KEY) || {}) }))

  useLayoutEffect(() => {
    let t = THEMES[settings.theme] || THEMES[0]
    if (settings.custom) {
      const c = settings.custom
      t = { d: shade(c, -0.65), m: shade(c, -0.35), g: c, s: shade(c, 0.3) }
    }
    const st = document.documentElement.style
    st.setProperty('--bg-deep', t.d)
    st.setProperty('--bg-mid', t.m)
    st.setProperty('--bg-glow', t.g)
    st.setProperty('--bg-glow-soft', t.s)
    st.setProperty('--font-ui', FONTS[settings.font] || FONTS.Quicksand)
    writeJSON(SETTINGS_KEY, settings)
  }, [settings])

  return {
    settings,
    setTheme: (theme) => setSettings((s) => ({ ...s, theme, custom: null })),
    setCustom: (custom) => setSettings((s) => ({ ...s, custom })),
    setFont: (font) => setSettings((s) => ({ ...s, font })),
    reset: () => setSettings(DEFAULT_SETTINGS),
  }
}
