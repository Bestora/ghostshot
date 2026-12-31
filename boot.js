// The session belongs to this small host. A release only replaces frame handlers.
const session = {
  mode: 'lobby',
  slots: ['keys', null, null, null],
  skins: [0, 0, 0, 0],
  keys: new Set(),
  pads: new Map(),
  scores: [],
  volume: 0.28,
  effects: 0.55,
  goal: 5,
  sensitivity: 1,
  arena: 0,
  difficulty: 1,
}
let active,
  revision,
  style,
  last = performance.now(),
  loading = false,
  backup
async function refresh() {
  if (loading) return
  loading = true
  let nextStyle
  try {
    const meta = await (await fetch('/release.json', { cache: 'no-store' })).json()
    const entry = meta['src/main.js']
    const key = JSON.stringify(entry)
    if (key === revision) return
    const next = await import('/' + entry.file)
    if (next.api !== 1 || typeof next.frame !== 'function') return
    nextStyle = document.createElement('link')
    nextStyle.rel = 'stylesheet'
    nextStyle.media = 'print'
    nextStyle.href = '/' + entry.css[0]
    await new Promise((ok, fail) => {
      nextStyle.onload = ok
      nextStyle.onerror = fail
      document.head.append(nextStyle)
    })
    backup = { active, style }
    next.mount(session)
    if (style) style.disabled = true
    nextStyle.media = 'all'
    active = next
    revision = key
    style = nextStyle
    document.documentElement.dataset.release = entry.file
  } catch (error) {
    nextStyle?.remove()
    console.warn('Update nicht geladen', error)
  } finally {
    loading = false
  }
}
function frame(time) {
  requestAnimationFrame(frame)
  const dt = Math.max(0, Math.min(0.06, (time - last) / 1000))
  last = time
  if (!active) return
  try {
    active.frame(session, dt)
    if (backup) {
      backup.style?.remove()
      backup = null
    }
  } catch (err) {
    if (backup?.active) {
      style.remove()
      ;({ style, active } = backup)
      style.disabled = false
      active.mount(session)
      backup = null
    }
    console.error(err)
  }
}
for (const name of [
  'keydown',
  'keyup',
  'mousedown',
  'mouseup',
  'mousemove',
  'click',
  'resize',
  'blur',
  'contextmenu',
  'gamepaddisconnected',
  'pointerlockchange',
  'fullscreenchange',
]) {
  window.addEventListener(name, (e) => active?.input(session, e))
}
active = Ghostshot
revision = JSON.stringify(initialRelease)
style = document.getElementById('initialStyle')
active.mount(session)
document.documentElement.dataset.release = initialRelease.file
if (location.protocol !== 'file:' && !window.offlineAudio) setInterval(refresh, 4500)
requestAnimationFrame(frame)
