import { useEffect, useState } from 'react'
import { ShootDayForm, CastSection, SceneSection } from './Forms'
import CallSheet from './CallSheet'
import { save, load, encodeSheet, decodeSheet } from './share'
import { findWarnings } from './warnings'

const emptySheet = { date: '', location: '', callTime: '', scenes: [], cast: [] }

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

  function deleteScene(id) {
    update('scenes', sheet.scenes.filter((s) => s.id !== id))
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}#${encodeSheet(sheet)}`
    setLink(url)
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // copying was blocked, the link is shown below to copy by hand
    }
  }

  const warnings = findWarnings(sheet)

  return (
    <main>
      <h1>Call sheet</h1>
      <ShootDayForm sheet={sheet} onChange={update} />
      <CastSection cast={sheet.cast} onAdd={addCast} onDelete={deleteCast} />
      <SceneSection
        scenes={sheet.scenes}
        cast={sheet.cast}
        onAdd={addScene}
        onDelete={deleteScene}
      />
      {warnings.length > 0 && (
        <div className="warnings" role="alert">
          <h2>Check before sending</h2>
          {warnings.map((w, i) => <p key={i}>{w}</p>)}
        </div>
      )}
      <CallSheet sheet={sheet} />
      <button type="button" onClick={share}>Copy share link</button>
      {link && (
        <label>
          Share link
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </main>
  )
}
