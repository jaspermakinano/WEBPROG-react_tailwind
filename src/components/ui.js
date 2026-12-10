// Shared class strings for the glassy chrome used across views.
export const glass = 'bg-white/14 backdrop-blur-[14px] border border-white/40 shadow-soft'
export const navRound = `${glass} size-11 rounded-[14px] grid place-items-center text-white hover:bg-white/24`
export const navMenu = `${glass} h-11 px-[22px] rounded-[14px] text-white font-bold text-sm hover:bg-white/24`

const toolBase = 'h-[38px] px-3 border-0 rounded-[10px] text-white text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap'
export const graphTool = (active = false) =>
  `${toolBase} ${active ? 'bg-white/24 shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.55)]' : 'bg-white/9 hover:bg-white/24'}`
export const graphToolDanger = `${toolBase} bg-white/9 hover:bg-danger/35`
export const islandBar = 'bg-[color-mix(in_srgb,var(--bg-deep)_78%,transparent)] backdrop-blur-[18px] border border-white/22 rounded-2xl shadow-soft'

const cBase = 'px-[18px] py-2.5 rounded-full font-bold text-[13.5px] border-0'
export const confirmBtn = {
  cancel: `${cBase} bg-white/14 text-white hover:bg-white/24`,
  ok: `${cBase} bg-danger text-white hover:bg-danger-deep`,
  neutral: `${cBase} bg-bg-glow text-white hover:brightness-110`,
}
