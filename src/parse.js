// Runs on Vercel's server, so the API key never reaches the browser
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

export default async function handler(req, res) {
  const text = req.body?.text
  if (req.method !== 'POST' || typeof text !== 'string' || !text.trim() || text.length > 3000) {
    return res.status(400).json({ error: 'Paste up to 3000 characters.' })
  }

  try {
    const reply = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: 'Extract film scenes from the text. Return a JSON array of objects with the string keys "number", "description", "time" (24-hour HH:MM). Use "" for anything missing. Do not invent values.' }],
          },
          contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      },
    )
    if (!reply.ok) throw new Error(`Gemini ${reply.status}: ${await reply.text()}`)

    const data = await reply.json()
    const output = data.candidates[0].content.parts.map((p) => p.text ?? '').join('')
    const scenes = JSON.parse(output)
    if (!Array.isArray(scenes)) throw new Error('Not a list')
    res.status(200).json({ scenes })
  } catch (error) {
    console.error(error) // shows in Vercel's logs
    res.status(500).json({ error: 'Could not read the list. Add the scenes by hand.' })
  }
}
