import { useState } from 'react'
import AuthScreen from './components/AuthScreen'
import { useConfirm } from './components/ConfirmProvider'
import EditorView from './components/EditorView'
import GraphView from './components/GraphView'
import SettingsModal from './components/SettingsModal'
import VaultPanel from './components/VaultPanel'
import { useIdeaStore } from './hooks/useIdeaStore'
import { useSettings } from './hooks/useSettings'

export default function App() {
  const store = useIdeaStore()
  const settings = useSettings()
  const confirm = useConfirm()

  const [session, setSession] = useState(null) // null = signed out, otherwise the label shown in the vault
  const [screen, setScreen] = useState('editor') // 'editor' | 'graph'
  const [vaultOpen, setVaultOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const { notes, activeId } = store
  const activeNote = notes.find((n) => n.id === activeId)

  const openNote = (id) => { store.setActiveId(id); setScreen('editor') }

  const enter = (label) => {
    openNote(store.ensureSeeded())
    setSession(label)
  }

  const newNote = () => {
    const n = store.createNote()
    setVaultOpen(false)
    openNote(n.id)
  }

  const deleteNote = async (id) => {
    const note = notes.find((n) => n.id === id)
    if (note && !(await confirm(`Delete "${note.title}"? This can't be undone.`, 'Delete'))) return
    store.deleteNote(id)
  }

  const logout = async () => {
    if (!(await confirm('Log out of Idea Graph? Your notes stay saved on this device.', 'Log out'))) return
    setVaultOpen(false)
    setSession(null)
  }

  if (!session) return <AuthScreen onEnter={enter} />

  const nav = { onSettings: () => setSettingsOpen(true), onMenu: () => setVaultOpen(true) }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[linear-gradient(165deg,var(--bg-deep)_0%,var(--bg-mid)_46%,var(--bg-glow-soft)_100%)]">
      {screen === 'editor' ? (
        activeNote ? (
          <EditorView
            key={activeNote.id}
            note={activeNote}
            notes={notes}
            onUpdate={store.updateNote}
            onOpenNote={openNote}
            onGraph={() => setScreen('graph')}
            {...nav}
          />
        ) : (
          <div className="grid h-full place-items-center px-6 text-center text-white/80">
            <div>
              <p className="mb-4 text-lg font-bold">No note open</p>
              <button onClick={newNote} className="rounded-full border-0 bg-white px-5 py-3 font-extrabold text-accent-deep">+ New Note</button>
              <button onClick={() => setScreen('graph')} className="ml-3 rounded-full border border-white/40 bg-white/14 px-5 py-3 font-bold text-white">Open graph</button>
              <button onClick={nav.onMenu} className="ml-3 rounded-full border border-white/40 bg-white/14 px-5 py-3 font-bold text-white">Menu</button>
            </div>
          </div>
        )
      ) : (
        <GraphView
          store={store}
          onBack={() => setScreen('editor')}
          onOpenNote={openNote}
          {...nav}
        />
      )}

      {vaultOpen && (
        <VaultPanel
          notes={notes}
          activeId={activeId}
          accountLabel={session}
          onSelect={(id) => { openNote(id); setVaultOpen(false) }}
          onDelete={deleteNote}
          onNew={newNote}
          onLogout={logout}
          onClose={() => setVaultOpen(false)}
        />
      )}
      {settingsOpen && <SettingsModal api={settings} onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
