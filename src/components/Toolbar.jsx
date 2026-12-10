import {
  AlignCenterIcon, AlignLeftIcon, AlignRightIcon, ChecklistIcon, FullscreenIcon,
  HighlightIcon, ImageIcon, RedoIcon, UndoIcon,
} from './Icons'

const ic = 'size-[18px]'

const TOOLS = [
  { icon: <UndoIcon className={ic} />, title: 'Undo', cmd: 'undo' },
  { icon: <RedoIcon className={ic} />, title: 'Redo', cmd: 'redo' },
  { icon: <>T<sub>x</sub></>, title: 'Clear formatting', cmd: 'removeFormat' },
  { sep: 1 },
  { icon: 'H2', title: 'Heading 2', cmd: 'formatBlock', arg: 'H2' },
  { icon: 'H3', title: 'Heading 3', cmd: 'formatBlock', arg: 'H3' },
  { sep: 2 },
  { icon: <b>B</b>, title: 'Bold', cmd: 'bold' },
  { icon: <i>I</i>, title: 'Italic', cmd: 'italic' },
  { icon: <u>U</u>, title: 'Underline', cmd: 'underline' },
  { icon: <s>S</s>, title: 'Strikethrough', cmd: 'strikeThrough' },
  { icon: <HighlightIcon className={ic} />, title: 'Highlight selected text', cmd: 'hiliteColor', arg: '#f9e26b', highlight: true },
  { sep: 3 },
  { icon: <ImageIcon className={ic} />, title: 'Insert image', action: 'image' },
  { icon: <ChecklistIcon className={ic} />, title: 'Checklist (turns selected lines into checklist items)', action: 'checklist' },
  { icon: <AlignLeftIcon className={ic} />, title: 'Align left', cmd: 'justifyLeft' },
  { icon: <AlignCenterIcon className={ic} />, title: 'Align center', cmd: 'justifyCenter' },
  { icon: <AlignRightIcon className={ic} />, title: 'Align right', cmd: 'justifyRight' },
  { sep: 4 },
  { icon: <FullscreenIcon className={ic} />, title: 'Fullscreen', action: 'fullscreen' },
]

export default function Toolbar({ onCommand, onImage, onChecklist, onFullscreen }) {
  const run = (t) => {
    if (t.cmd) return onCommand(t.cmd, t.arg)
    if (t.action === 'image') return onImage()
    if (t.action === 'checklist') return onChecklist()
    if (t.action === 'fullscreen') return onFullscreen()
  }
  return (
    <div className="sticky top-0 z-[5] mb-4 flex flex-wrap items-center gap-[5px] rounded-card border border-white/70 bg-white/92 p-2 shadow-card max-[800px]:flex-nowrap max-[800px]:overflow-x-auto">
      {TOOLS.map((t, i) =>
        t.sep ? (
          <div key={'s' + t.sep} className="mx-1 my-0.5 w-px self-stretch bg-line" />
        ) : (
          <button
            key={i}
            type="button"
            title={t.title}
            aria-label={t.title}
            onMouseDown={(e) => e.preventDefault()} // keep the text selection in the editor
            onClick={() => run(t)}
            className={`flex size-[34px] shrink-0 items-center justify-center rounded-[9px] border-0 bg-transparent text-sm font-bold hover:bg-accent-tint hover:text-accent-deep ${t.highlight ? 'text-[#a87d00]' : 'text-ink-soft'}`}
          >
            {t.icon}
          </button>
        ),
      )}
    </div>
  )
}
