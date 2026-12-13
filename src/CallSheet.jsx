import { useState } from 'react'

const byTime = (list, field) =>
  [...list].sort((a, b) => a[field].localeCompare(b[field]))

const niceDate = (date) =>
  new Date(date + 'T00:00').toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

const mapLink = (place) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`

export default function CallSheet({ sheet }) {
  const { date, location, callTime, scenes, cast } = sheet
  const [selectedId, setSelectedId] = useState(null) // null means everyone
  const me = cast.find((c) => c.id === selectedId)

  // In personal view, keep only this person and their scenes
  const shownScenes = me ? scenes.filter((s) => s.castIds.includes(me.id)) : scenes
  const shownCast = me ? [me] : cast

  const names = (ids) =>
    cast.filter((c) => ids.includes(c.id)).map((c) => c.name).join(', ')

  return (
    <section className="sheet">
      <h2>{date ? niceDate(date) : 'Date not set'}</h2>
      <p>
        {location || 'Location not set'}
        {location && (
          <> <a href={mapLink(location)} target="_blank" rel="noreferrer">Get directions</a></>
        )}
      </p>
      <p className="call">
        {me ? `${me.name}, your call is ${me.callTime}` : `General call ${callTime || 'not set'}`}
      </p>

      {cast.length > 0 && (
        <div className="people">
          <button type="button" aria-pressed={!me} onClick={() => setSelectedId(null)}>
            Everyone
          </button>
          {cast.map((c) => (
            <button type="button" key={c.id} aria-pressed={me?.id === c.id}
              onClick={() => setSelectedId(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      <h3>{me ? 'Your scenes' : 'Scenes'}</h3>
      {shownScenes.length === 0 && <p>No scenes listed.</p>}
      <ul>
        {byTime(shownScenes, 'time').map((s) => (
          <li key={s.id}>
            <strong>{s.time}</strong>
            <div>
              Scene {s.number}: {s.description}
              {s.castIds.length > 0 && <div>Cast: {names(s.castIds)}</div>}
            </div>
          </li>
        ))}
      </ul>

      <h3>{me ? 'Your call' : 'Cast calls'}</h3>
      {cast.length === 0 && <p>No cast added yet.</p>}
      <ul>
        {byTime(shownCast, 'callTime').map((c) => (
          <li key={c.id}>
            <strong>{c.callTime}</strong>
            <div>{c.name} as {c.character}</div>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => window.print()}>
        Print or save as PDF
      </button>
    </section>
  )
}
