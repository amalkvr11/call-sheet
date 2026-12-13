import { useState } from 'react'

export function ShootDayForm({ sheet, onChange }) {
  return (
    <section>
      <h2>Shoot day</h2>
      <label>
        Date
        <input type="date" value={sheet.date}
          onChange={(e) => onChange('date', e.target.value)} />
      </label>
      <label>
        Location
        <input value={sheet.location}
          onChange={(e) => onChange('location', e.target.value)} />
      </label>
      <label>
        General call time
        <input type="time" value={sheet.callTime}
          onChange={(e) => onChange('callTime', e.target.value)} />
      </label>
    </section>
  )
}

const emptyPerson = { name: '', character: '', callTime: '' }

export function CastSection({ cast, onAdd, onDelete }) {
  const [person, setPerson] = useState(emptyPerson)
  const set = (field) => (e) => setPerson({ ...person, [field]: e.target.value })

  function submit(e) {
    e.preventDefault() // stop the page from reloading
    onAdd(person)
    setPerson(emptyPerson)
  }

  return (
    <section>
      <h2>Cast</h2>
      <form onSubmit={submit}>
        <label>Name<input required value={person.name} onChange={set('name')} /></label>
        <label>Character<input required value={person.character} onChange={set('character')} /></label>
        <label>Call time<input required type="time" value={person.callTime} onChange={set('callTime')} /></label>
        <button>Add cast member</button>
      </form>
      <ul>
        {cast.map((c) => (
          <li key={c.id}>
            {c.callTime} {c.name} as {c.character}
            <button type="button" onClick={() => onDelete(c.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const emptyScene = { number: '', description: '', time: '', castIds: [] }

export function SceneSection({ scenes, cast, onAdd, onDelete }) {
  const [scene, setScene] = useState(emptyScene)
  const set = (field) => (e) => setScene({ ...scene, [field]: e.target.value })

  // Tick or untick a cast member for this scene
  function toggle(id) {
    const castIds = scene.castIds.includes(id)
      ? scene.castIds.filter((x) => x !== id)
      : [...scene.castIds, id]
    setScene({ ...scene, castIds })
  }

  function submit(e) {
    e.preventDefault()
    // drop ids of anyone deleted while this form was open
    const castIds = scene.castIds.filter((id) => cast.some((c) => c.id === id))
    onAdd({ ...scene, castIds })
    setScene(emptyScene)
  }

  return (
    <section>
      <h2>Scenes</h2>
      <form onSubmit={submit}>
        <label>Scene number<input required value={scene.number} onChange={set('number')} /></label>
        <label>Description<input required value={scene.description} onChange={set('description')} /></label>
        <label>Time<input required type="time" value={scene.time} onChange={set('time')} /></label>
        {cast.length > 0 && (
          <fieldset>
            <legend>Cast in this scene</legend>
            {cast.map((c) => (
              <label key={c.id} className="tick">
                <input type="checkbox" checked={scene.castIds.includes(c.id)}
                  onChange={() => toggle(c.id)} />
                {c.name}
              </label>
            ))}
          </fieldset>
        )}
        <button>Add scene</button>
      </form>
      <ul>
        {scenes.map((s) => (
          <li key={s.id}>
            {s.time} Scene {s.number}: {s.description}
            <button type="button" onClick={() => onDelete(s.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
