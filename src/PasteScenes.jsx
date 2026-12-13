import { useState } from 'react'

export default function PasteScenes({ onAdd }) {
  const [text, setText] = useState('')
  const [found, setFound] = useState([])
  const [status, setStatus] = useState('')

  async function read() {
    setStatus('Reading…')
    setFound([])
    try {
      const reply = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const data = await reply.json()
      if (!reply.ok) throw new Error(data.error)
      // Keep only complete scenes, the rest must be typed by hand
      const good = data.scenes.filter((s) => s.number && s.description && /^\d\d:\d\d$/.test(s.time))
      setFound(good)
      setStatus(`Found ${good.length} complete scenes, skipped ${data.scenes.length - good.length}.`)
    } catch {
      setStatus('Could not read the list. Try again or add scenes by hand.')
    }
  }

  function add() {
    onAdd(found)
    setFound([])
    setText('')
    setStatus('Added. Now tick the cast if needed.')
  }

  return (
    <section>
      <h2>AI helper</h2>
      <label>
        Paste a scene list
        <textarea rows="4" maxLength="3000" style={{ width: '100%', font: 'inherit' }}
          value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Sc 12 Maya waits by the nets 7am" />
      </label>
      <button type="button" onClick={read} disabled={!text.trim() || status === 'Reading…'}>
        Read scenes
      </button>
      <p role="status">{status}</p>
      {found.length > 0 && (
        <>
          <ul>{found.map((s, i) => <li key={i}>{s.time} Scene {s.number}: {s.description}</li>)}</ul>
          <button type="button" onClick={add}>Add these scenes</button>
        </>
      )}
    </section>
  )
}
