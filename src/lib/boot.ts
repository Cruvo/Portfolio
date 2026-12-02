const MIN_VISIBLE = 900 // ms: avoids a one-frame flash on fast connections

/** Fade out the loading screen that index.html paints before any script runs. */
export function hideBoot() {
  const el = document.getElementById('boot')
  if (!el || el.classList.contains('done')) return
  const wait = Math.max(0, MIN_VISIBLE - performance.now())
  setTimeout(() => {
    el.classList.add('done')
    setTimeout(() => el.remove(), 700)
  }, wait)
}

// never leave visitors stuck behind it, whatever fails to load
setTimeout(hideBoot, 12000)
