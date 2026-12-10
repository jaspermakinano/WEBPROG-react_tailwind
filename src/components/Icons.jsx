const Svg = ({ children, className = '', sw = 1.8 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    {children}
  </svg>
)

export const GraphIcon = (p) => (
  <Svg {...p}><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="6" r="2.2" /><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="18" r="2.2" /><circle cx="12" cy="12" r="2.2" /><path d="M8 7l2.5 3.5M16 7l-2.5 3.5M8 17l2.5-3.5M16 17l-2.5-3.5" /></Svg>
)
export const FolderIcon = (p) => (
  <Svg {...p}><path d="M4 19V7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /></Svg>
)
export const SlidersIcon = (p) => (
  <Svg {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></Svg>
)
export const BrandIcon = (p) => (
  <Svg {...p}><circle cx="6" cy="7" r="2" /><circle cx="17" cy="5" r="2" /><circle cx="18" cy="17" r="2" /><circle cx="7" cy="18" r="2" /><path d="M8 7.3l7-1.7M7.4 9l-.1 7M9 17.6l7-1M16.7 7l1 8" /></Svg>
)
export const UserIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="8" r="3.5" /><path d="M4 20c1.6-4 5-6 8-6s6.4 2 8 6" /></Svg>
)
export const PenIcon = (p) => (
  <Svg sw={2} {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Svg>
)
export const EraserIcon = (p) => (
  <Svg sw={2} {...p}><path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21" /><path d="M22 21H7" /><path d="m5 11 9 9" /></Svg>
)
export const UndoIcon = (p) => (<Svg sw={1.9} {...p}><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></Svg>)
export const RedoIcon = (p) => (<Svg sw={1.9} {...p}><path d="m15 14 5-5-5-5" /><path d="M20 9H10a6 6 0 0 0 0 12h3" /></Svg>)
export const HighlightIcon = (p) => (<Svg sw={1.9} {...p}><path d="m9 11-6 6v3h9l3-3" /><path d="m22 12-4.5 4.5a2.12 2.12 0 0 1-3 0l-5-5a2.12 2.12 0 0 1 0-3L14 4" /></Svg>)
export const ImageIcon = (p) => (<Svg sw={1.9} {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 9" /></Svg>)
export const ChecklistIcon = (p) => (<Svg sw={1.9} {...p}><rect x="3" y="4" width="5" height="5" rx="1" /><path d="m4 6.5 1 1 2-2.2" /><path d="M11 6.5h10" /><rect x="3" y="14" width="5" height="5" rx="1" /><path d="M11 16.5h10" /></Svg>)
export const AlignLeftIcon = (p) => (<Svg sw={1.9} {...p}><path d="M4 6h16M4 10h10M4 14h16M4 18h10" /></Svg>)
export const AlignCenterIcon = (p) => (<Svg sw={1.9} {...p}><path d="M4 6h16M7 10h10M4 14h16M7 18h10" /></Svg>)
export const AlignRightIcon = (p) => (<Svg sw={1.9} {...p}><path d="M4 6h16M10 10h10M4 14h16M10 18h10" /></Svg>)
export const FullscreenIcon = (p) => (<Svg sw={1.9} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>)
