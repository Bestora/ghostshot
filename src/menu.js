import { tr } from './language.js'
const $ = (id) => document.getElementById(id)
const wrap = (index, length) => (index + length) % length

// Repeat in a held direction, but don't carry movement through to a newly opened menu.
export function direction(pad, old, scope) {
  const b = pad.buttons
  let x = Number(!!b[15]) - Number(!!b[14])
  let y = Number(!!b[13]) - Number(!!b[12])
  if (!x && !y) {
    const [a = 0, b = 0] = pad.axes
    const threshold = old?.direction ? 0.42 : 0.6
    if (Math.max(Math.abs(a), Math.abs(b)) >= threshold) {
      if (Math.abs(a) > Math.abs(b)) x = Math.sign(a)
      else y = Math.sign(b)
    }
  }
  pad.scope = scope
  pad.direction = y ? y * 2 : x
  if (!scope || !pad.direction) return
  const time = performance.now()
  if (old?.direction === pad.direction) {
    pad.repeat = old.scope === scope ? old.repeat : Infinity
    if (!(time >= pad.repeat)) return
    pad.repeat = time + 120
  } else {
    pad.repeat = time + 380
  }
  return { x: y ? 0 : x, y }
}

export function padMode(enabled) {
  document.documentElement.classList.toggle('gamepad', enabled)
}

export function focusLobby(s, key = s.lobbyKey || 'start') {
  if (s.mode !== 'lobby' || s.panel || !s.slots.some((v) => typeof v === 'number')) return
  s.lobbyKey = key
  $(key)?.focus({ preventScroll: true })
  document.querySelector('.join').innerHTML = padHint(s)
}

export function navigateLobby(s, joined, { x, y }) {
  const key = s.lobbyKey || 'start'
  const cards = s.slots.map((_, i) => 'seat' + i)
  const rows = [
    ['devices', 'online', 'audio', 'settings', 'screen'],
    ...(matchMedia('(max-width: 700px) and (orientation: portrait)').matches
      ? [cards.slice(0, 2), cards.slice(2)]
      : [cards]),
    ['start'],
    ['mode', 'district'],
    ['rules', 'controls'],
  ]
  const row = rows.findIndex((items) => items.includes(key))
  const column = rows[row].indexOf(key)
  if (x) {
    if (key === 'start') return 'skin'
    focusLobby(s, rows[row][wrap(column + x, rows[row].length)])
  } else {
    const next = rows[wrap(row + y, rows.length)]
    let target = next[Math.min(column, next.length - 1)]
    if (next.includes('settings')) target = 'settings'
    if (key === 'start' && next[0].startsWith('seat')) target = next[joined % next.length]
    focusLobby(s, target)
  }
}

function padHint(s) {
  if (!s.slots.some((v) => typeof v === 'number')) return
  const key = s.lobbyKey || 'start'
  const hint =
    key === 'start'
      ? tr('← → Look', '← → Style')
      : key.startsWith('seat')
        ? s.slots[Number(key.at(-1))] === null
          ? tr('Bot hinzufügen', 'Add bot')
          : s.slots[Number(key.at(-1))] === 'bot'
            ? tr('Bot entfernen', 'Remove bot')
            : tr('Look ändern', 'Change style')
        : tr('Auswählen', 'Select')
  return (
    '<span>✛ ' +
    tr('Menü', 'Menu') +
    '</span><i></i><b class="a">A</b> ' +
    (key === 'start' ? tr('Beitreten / Start', 'Join / Start') : hint) +
    '<i></i><b class="b">B</b> ' +
    tr('Verlassen', 'Leave') +
    '<i></i>' +
    (key === 'start' ? hint : '☰ Start')
  )
}

export function focusPanel(button) {
  button.focus({ preventScroll: true })
  const panel = $('panel')
  const bounds = panel.getBoundingClientRect()
  const box = button.getBoundingClientRect()
  if (box.top < bounds.top + 12) panel.scrollTop += box.top - bounds.top - 18
  if (box.bottom > bounds.bottom - 12) panel.scrollTop += box.bottom - bounds.bottom + 18
}

export function navigatePanel({ x, y }, action) {
  const panel = $('panel')
  const controls = Array.from(panel.querySelectorAll('button:enabled,input:enabled'))
  if (!controls.length) return
  if (controls.length === 1) {
    panel.scrollTop += (x || y) * 90
    return
  }
  const el = document.activeElement
  if (x && el.matches('input[type=range],input[type=number]') && panel.contains(el)) {
    const amount = el.type === 'number' ? 1 : 5
    if (x > 0) el.stepUp(amount)
    else el.stepDown(amount)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    focusPanel(el)
    return
  }
  if (x && el.classList.contains('option')) {
    action(el.id, x)
    focusPanel($(el.id) || el)
    return
  }
  const index = controls.indexOf(el)
  const next = controls[wrap(index + (x || y), controls.length)]
  focusPanel(next)
  if (next === controls[0]) panel.scrollTop = 0
}

export function scrollPanel(pad, dt) {
  const value = pad.axes[3] || 0
  if (Math.abs(value) > 0.22) $('panel').scrollTop += value * dt * 600
}
