// Times are "HH:MM" text, so < and > compare them correctly
export function findWarnings({ callTime, scenes, cast }) {
  const warnings = []

  for (const c of cast) {
    if (callTime && c.callTime < callTime) {
      warnings.push(`${c.name} is called at ${c.callTime}, before the general call.`)
    }
  }

  scenes.forEach((scene, i) => {
    // Actor arrives after their scene has started
    for (const c of cast) {
      if (scene.castIds.includes(c.id) && c.callTime > scene.time) {
        warnings.push(`${c.name} is called after scene ${scene.number} starts.`)
      }
    }
    // Compare only with later scenes, so each pair is reported once
    for (const other of scenes.slice(i + 1)) {
      if (other.time === scene.time) {
        warnings.push(`Scenes ${scene.number} and ${other.number} are both at ${scene.time}.`)
      }
    }
  })

  return warnings
}
