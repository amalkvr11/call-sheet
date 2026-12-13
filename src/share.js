const KEY = 'call-sheet'

export function save(sheet) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sheet))
  } catch {
    // storage can be blocked, the app still works without saving
  }
}

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

// The whole sheet travels inside the link, after the #
export const encodeSheet = (sheet) => encodeURIComponent(JSON.stringify(sheet))

export function decodeSheet(text) {
  try {
    const sheet = JSON.parse(decodeURIComponent(text))
    return Array.isArray(sheet?.scenes) && Array.isArray(sheet?.cast) ? sheet : null
  } catch {
    return null // broken or cut-off link
  }
}
