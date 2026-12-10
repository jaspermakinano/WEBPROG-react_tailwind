import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { confirmBtn } from './ui'

const ConfirmContext = createContext(() => Promise.resolve(false))
export const useConfirm = () => useContext(ConfirmContext)

/** Promise-based replacement for window.confirm(): `if (await confirm('Sure?', 'Delete')) ...` */
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null) // { message, okLabel }
  const resolver = useRef(null)

  const confirm = useCallback((message, okLabel = 'Confirm') => {
    setState({ message, okLabel })
    return new Promise((resolve) => { resolver.current = resolve })
  }, [])

  const finish = (result) => {
    setState(null)
    resolver.current?.(result)
    resolver.current = null
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-[color-mix(in_srgb,var(--bg-deep)_60%,transparent)]"
          onClick={(e) => e.target === e.currentTarget && finish(false)}
        >
          <div role="alertdialog" className="w-[min(360px,calc(100vw-48px))] rounded-[20px] border border-white/24 bg-bg-deep px-[26px] pt-[26px] pb-5 text-white shadow-deep">
            <p className="mb-5 text-[14.5px] leading-[1.55]">{state.message}</p>
            <div className="flex justify-end gap-2.5">
              <button className={confirmBtn.cancel} onClick={() => finish(false)}>Cancel</button>
              <button className={confirmBtn.ok} onClick={() => finish(true)} autoFocus>{state.okLabel}</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}
