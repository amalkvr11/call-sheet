import './dashboard.css'

// Photos live in public/photos. A missing photo just leaves a dark background.
const photos = ['photo1.jpg', 'photo2.jpg', 'photo3.jpg']

export default function Dashboard({ sheet, warnings }) {
  const firstScene = sheet.scenes.map((s) => s.time).sort()[0]
  const stats = [
    ['General call', sheet.callTime || 'Not set'],
    ['First scene', firstScene || 'Not set'],
    ['Scenes', sheet.scenes.length],
    ['Cast', sheet.cast.length],
  ]
  // The crew view passes no warnings, so the tile is hidden there
  if (warnings !== undefined) stats.push(['Warnings', warnings])

  return (
    <div className="dash">
      <div className="dash-photos">
        {photos.map((file, i) => (
          <div key={file} style={{ backgroundImage: `url(/photos/${file})`, animationDelay: `${i * 6}s` }} />
        ))}
        <p>{sheet.location || 'Plan your shoot day'}</p>
      </div>
      <dl className="dash-stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
