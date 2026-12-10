import { useState } from 'react'
import { UserIcon } from './Icons'
import { REMEMBER_KEY, readJSON, writeJSON } from '../lib/storage'

const COPY = {
  signin: { title: 'Sign In', sub: 'Welcome to Idea Graph', submit: 'Sign In', switchLabel: "Don't have an account? Sign up" },
  signup: { title: 'Create your account', sub: 'Start mapping your ideas', submit: 'Create account', switchLabel: 'Already have an account? Sign in' },
  forgot: { title: 'Reset password', sub: 'Enter your username to get a reset link', submit: 'Send reset link', switchLabel: 'Back to sign in' },
}

const field =
  'w-full mb-3 rounded-full border-[1.5px] border-white/55 bg-white/8 px-5 py-[13px] text-sm font-semibold text-white outline-none placeholder:font-semibold placeholder:text-white/70 transition-colors focus:border-white focus:bg-white/14'

const PROVIDERS = [
  { name: 'Google', glyph: <span className="inline-flex size-4 items-center justify-center rounded bg-white text-[11px] font-black text-[#EA4335]">G</span> },
  {
    name: 'Microsoft',
    glyph: (
      <span className="grid size-4 grid-cols-2 gap-px rounded bg-white p-[3px]">
        <span style={{ background: '#F35325' }} /><span style={{ background: '#81BC06' }} />
        <span style={{ background: '#05A6F0' }} /><span style={{ background: '#FFBA08' }} />
      </span>
    ),
  },
  { name: 'Facebook', glyph: <span className="inline-flex size-4 items-center justify-center rounded bg-white text-xs font-black text-[#1877F2]">f</span> },
]

export default function AuthScreen({ onEnter }) {
  const remembered = readJSON(REMEMBER_KEY)
  const [mode, setMode] = useState('signin')
  const [user, setUser] = useState(remembered?.u || '')
  const [pass, setPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [remember, setRemember] = useState(!!remembered)
  const [hint, setHint] = useState({ msg: '', ok: false })
  const [busy, setBusy] = useState(null) // provider name while "connecting"

  const copy = COPY[mode]
  const changeMode = (m) => { setMode(m); setHint({ msg: '', ok: false }) }
  const say = (msg, ok = false) => setHint({ msg, ok })

  const submit = (e) => {
    e.preventDefault()
    const name = user.trim()
    if (mode === 'forgot') {
      if (!name) return say('Enter your username first.')
      return say(`If an account exists for "${name}", a reset link is on its way. (Demo: no email is actually sent.)`, true)
    }
    if (!name || !pass) return say('Enter a username and password to continue.')
    if (mode === 'signup') {
      if (pass.length < 4) return say('Password should be at least 4 characters.')
      if (pass !== confirm) return say('Passwords do not match.')
      say('Account created — signing you in…', true)
      setTimeout(() => onEnter('Signed in as ' + name), 500)
      return
    }
    if (remember) writeJSON(REMEMBER_KEY, { u: name })
    else localStorage.removeItem(REMEMBER_KEY)
    say('Signing in…', true)
    setTimeout(() => onEnter('Signed in as ' + name), 350)
  }

  const social = (provider) => {
    setBusy(provider)
    say(`Connecting to ${provider}…`, true)
    setTimeout(() => {
      say(`Signed in with ${provider}.`, true)
      setTimeout(() => onEnter('Signed in with ' + provider), 450)
    }, 800)
  }

  return (
    <div className="fixed inset-0 flex overflow-y-auto p-4 bg-[linear-gradient(160deg,var(--bg-deep)_0%,var(--bg-mid)_55%,var(--bg-glow)_100%)]">
      <div className="bg-decor pointer-events-none fixed inset-0 z-0 overflow-hidden" />
      <div className="relative z-[2] m-auto">
        <form
          onSubmit={submit}
          className="w-[360px] rounded-panel border border-white/40 bg-white/10 px-[30px] pt-8 pb-7 shadow-deep backdrop-blur-[22px] max-[800px]:w-[min(340px,calc(100vw-32px))] max-[400px]:px-5"
        >
          <div className="mb-[22px] flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-white/85">
              <UserIcon className="size-[23px] text-white" />
            </div>
            <div>
              <h1 className="text-[21px] font-bold tracking-[.2px]">{copy.title}</h1>
              <p className="mt-0.5 text-[12.5px] text-white/72">{copy.sub}</p>
            </div>
          </div>

          <input className={field} placeholder="Username" autoComplete="username" aria-label="Username" value={user} onChange={(e) => setUser(e.target.value)} />
          {mode !== 'forgot' && (
            <>
              <input className={field} placeholder="Password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} aria-label="Password" value={pass} onChange={(e) => setPass(e.target.value)} />
              {mode === 'signup' && (
                <input className={field} placeholder="Confirm password" type="password" autoComplete="new-password" aria-label="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              )}
              <div className="mx-1 mt-0.5 mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-[7px] text-[12.5px] font-bold text-white/85">
                  <input type="checkbox" className="size-[15px] accent-accent" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Remember password
                </label>
                <button
                  type="button"
                  onClick={() => changeMode('forgot')}
                  className={`border-0 bg-transparent py-0.5 text-[12.5px] font-bold text-white/85 hover:text-white hover:underline hover:underline-offset-[3px] ${mode === 'signup' ? 'invisible' : ''}`}
                >
                  Forgot password?
                </button>
              </div>
            </>
          )}

          <button type="submit" className="mt-2 w-full rounded-full border-0 bg-white p-[13px] text-sm font-extrabold tracking-[.2px] text-accent-deep transition hover:-translate-y-px hover:shadow-[0_10px_22px_rgba(0,0,0,.22)] active:translate-y-0">
            {copy.submit}
          </button>
          <div className={`mt-2.5 min-h-4 text-center text-xs font-bold ${hint.ok ? 'text-[#c9f5d9]' : 'text-[#ffd7dd]'}`} role="status">{hint.msg}</div>

          {mode !== 'forgot' && (
            <>
              <div className="mt-[18px] mb-3.5 flex items-center gap-2.5 text-[11px] font-bold tracking-[.06em] text-white/55 uppercase before:h-px before:flex-1 before:bg-white/22 before:content-[''] after:h-px after:flex-1 after:bg-white/22 after:content-['']">
                or continue with
              </div>
              <div className="flex gap-2.5">
                {PROVIDERS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    title={`Continue with ${p.name}`}
                    disabled={!!busy}
                    onClick={() => social(p.name)}
                    className="flex h-[42px] min-w-fit flex-1 px-1.5 items-center justify-center gap-[7px] rounded-[14px] border border-white/40 bg-white/10 text-[13px] font-bold text-white transition hover:-translate-y-px hover:bg-white/20 disabled:pointer-events-none disabled:opacity-70"
                  >
                    {busy === p.name ? 'Connecting…' : <>{p.glyph} {p.name}</>}
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => changeMode(mode === 'signin' ? 'signup' : 'signin')}
            className="mt-4 w-full border-0 bg-transparent text-center text-[12.5px] font-bold text-white underline underline-offset-[3px] opacity-90 hover:opacity-100"
          >
            {copy.switchLabel}
          </button>
        </form>
      </div>
    </div>
  )
}
