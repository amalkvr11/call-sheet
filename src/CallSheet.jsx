// Copy the list before sorting, so the saved data is never changed
const byTime = (list, field) =>
  [...list].sort((a, b) => a[field].localeCompare(b[field]))

// Turns "2026-12-20" into "Sunday, 20 December 2026"
const niceDate = (date) =>
  new Date(date + 'T00:00').toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

export default function CallSheet({ sheet }) {
  const { date, location, callTime, scenes, cast } = sheet
  const names = (ids) =>
    cast.filter((c) => ids.includes(c.id)).map((c) => c.name).join(', ')

  return (
    <section className="sheet">
      <h2>{date ? niceDate(date) : 'Date not set'}</h2>
      <p>{location || 'Location not set'}</p>
      <p className="call">General call {callTime || 'not set'}</p>

      <h3>Scenes</h3>
      {scenes.length === 0 && <p>No scenes added yet.</p>}
      <ul>
        {byTime(scenes, 'time').map((s) => (
          <li key={s.id}>
            <strong>{s.time}</strong>
            <div>
              Scene {s.number}: {s.description}
              {s.castIds.length > 0 && <div>Cast: {names(s.castIds)}</div>}
            </div>
          </li>
        ))}
      </ul>

      <h3>Cast calls</h3>
      {cast.length === 0 && <p>No cast added yet.</p>}
      <ul>
        {byTime(cast, 'callTime').map((c) => (
          <li key={c.id}>
            <strong>{c.callTime}</strong>
            <div>{c.name} as {c.character}</div>
          </li>
        ))}
      </ul>
    </section>
  )
}
