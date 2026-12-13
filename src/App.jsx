import { useEffect, useState } from 'react'
import { ShootDayForm, CastSection, SceneSection } from './Forms'
import CallSheet from './CallSheet'
import { save, load, encodeSheet, decodeSheet } from './share'
import PasteScenes from './PasteScenes'
import Dashboard from './Dashboard'
import { findWarnings } from './warnings'

const emptySheet = { date: '', location: '', callTime: '', scenes: [], cast: [] }

const sampleSheet = {
  date: '2026-12-20', location: 'Fort Kochi Beach', callTime: '06:00',
  cast: [
    { id: 'a', name: 'Anu', character: 'Maya', callTime: '06:30' },
    { id: 'r', name: 'Rahul', character: 'Dev', callTime: '08:00' },
  ],
  scenes: [
    { id: '1', number: '12', description: 'Maya waits by the nets', time: '07:00', castIds: ['a'] },
    { id: '2', number: '14', description: 'Dev arrives, they argue', time: '09:00', castIds: ['a', 'r'] },
  ],
}

// Reload if someone opens another sheet link in the same tab
window.addEventListener('hashchange', () => window.location.reload())

export default function App() {
  const hash = window.location.hash.slice(1)

  // A link with data opens a read-only sheet, so nobody's saved work is touched
  if (hash) {
    const shared = decodeSheet(hash)
    return (
      <main>
        <h1>Call sheet</h1>
        {shared && <Dashboard sheet={shared} />}
        {shared ? <CallSheet sheet={shared} /> : <p>This link is broken. Ask for it again.</p>}
      </main>
    )
  }

  return <Editor />
}

function Editor() {
  // Start from the saved sheet if there is one
  const [sheet, setSheet] = useState(() => load() ?? emptySheet)
  const [link, setLink] = useState('')

  // Save after every change
  useEffect(() => {
    save(sheet)
  }, [sheet])

  function update(field, value) {
    setSheet((old) => ({ ...old, [field]: value }))
  }

  function addCast(person) {
    update('cast', [...sheet.cast, { ...person, id: String(Date.now()) }])
  }

  function deleteCast(id) {
    setSheet((old) => ({
      ...old,
      cast: old.cast.filter((c) => c.id !== id),
      scenes: old.scenes.map((s) => ({
        ...s,
        castIds: s.castIds.filter((castId) => castId !== id),
      })),
    }))
  }

  function addScene(scene) {
    update('scenes', [...sheet.scenes, { ...scene, id: String(Date.now()) }])
  }

  // Scenes from the AI helper have no cast ticked yet
  function addScenes(list) {
    const added = list.map((s, i) => ({ ...s, id: `${Date.now()}-${i}`, castIds: [] }))
    update('scenes', [...sheet.scenes, ...added])
  }

  function deleteScene(id) {
    update('scenes', sheet.scenes.filter((s) => s.id !== id))
  }

  const makeUrl = () =>
    `${window.location.origin}${window.location.pathname}#${encodeSheet(sheet)}`

  const isEmpty = !sheet.date && !sheet.location && !sheet.cast.length && !sheet.scenes.length
  const message = `Call sheet for ${sheet.date || 'the shoot'}: ${makeUrl()}`

  async function share() {
    const url = makeUrl()
    setLink(url)
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // copying was blocked, the link is shown below to copy by hand
    }
  }

  const warnings = findWarnings(sheet)

  return (
    <main className="wide">
      <header>
        <h1>Call sheet</h1>
        {isEmpty && (
          <button type="button" onClick={() => setSheet(sampleSheet)}>Load a sample day</button>
        )}
      </header>

      <Dashboard sheet={sheet} warnings={warnings.length} />

      <div className="layout">
        <div className="editor">
          <ShootDayForm sheet={sheet} onChange={update} />
          <CastSection cast={sheet.cast} onAdd={addCast} onDelete={deleteCast} />
          <PasteScenes onAdd={addScenes} />
          <SceneSection scenes={sheet.scenes} cast={sheet.cast}
            onAdd={addScene} onDelete={deleteScene} />
        </div>

        <div className="preview">
          {warnings.length > 0 && (
            <div className="warnings" role="alert">
              <h2>Check before sending</h2>
              {warnings.map((w, i) => <p key={i}>{w}</p>)}
            </div>
          )}
          <CallSheet sheet={sheet} />
          <div className="actions">
            <button type="button" onClick={share}>Copy share link</button>
            <a href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank" rel="noreferrer">Send on WhatsApp</a>
          </div>
          {link && (
            <label className="actions">
              Share link
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
            </label>
          )}
        </div>
      </div>
    </main>
  )
}
