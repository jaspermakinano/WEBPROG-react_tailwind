import { SlidersIcon } from './Icons'
import { navMenu, navRound } from './ui'

/** Top-right button cluster shared by the editor and graph views. `children` is the view-switch button. */
export default function TopNav({ children, onSettings, onMenu, fixed = false }) {
  return (
    <div className={`${fixed ? 'fixed' : 'absolute'} top-[22px] right-6 z-50 flex items-center gap-2.5 max-[800px]:top-3.5 max-[800px]:right-3.5`}>
      {children}
      <button className={navRound} title="Settings" aria-label="Settings" onClick={onSettings}>
        <SlidersIcon className="size-[19px]" />
      </button>
      <button className={navMenu} onClick={onMenu}>Menu</button>
    </div>
  )
}
