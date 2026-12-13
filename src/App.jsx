import CallSheet from './CallSheet'
import { useState } from 'react'
import { ShootDayForm, CastSection, SceneSection } from './Forms'

const emptySheet = { date: '', location: '', callTime: '', scenes: [], cast: [] }

export default function App() {
  // All the data lives here. Forms receive it and send changes back.
  const [sheet, setSheet] = useState(emptySheet)

  // Change one field and keep the rest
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
      // also remove this person from every scene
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
<CallSheet sheet={sheet} />
    </main>
  )
}
