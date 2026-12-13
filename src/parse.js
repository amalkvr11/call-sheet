// Runs on Vercel's server, so the API key never reaches the browser
export default async function handler(req, res) {
  const text = req.body?.text
  if (req.method !== 'POST' || typeof text !== 'string' || !text.trim() || text.length > 3000) {
    return res.status(400).json({ error: 'Paste up to 3000 characters.' })
  }

  try {
    const reply = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: 2000,
        thinking: { type: 'disabled' },
        system: 'Extract film scenes from the text. Reply with only a JSON array of objects with the string keys "number", "description", "time" (24-hour HH:MM). Use "" for anything missing. Do not invent values.',
        messages: [{ role: 'user', content: text }],
      }),
    })
    if (!reply.ok) throw new Error(`API status ${reply.status}`)

    const data = await reply.json()
    const output = data.content.filter((b) => b.type === 'text').map((b) => b.text).join('')
    // Take only the array, in case there is extra text around it
    const scenes = JSON.parse(output.slice(output.indexOf('['), output.lastIndexOf(']') + 1))
    res.status(200).json({ scenes })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not read the list. Add the scenes by hand.' })
  }
}
