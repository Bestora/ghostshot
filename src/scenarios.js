import { tr } from './language.js'
import { underwater } from './layouts/index.js'

// Durations are match seconds. The same cue is sampled by physics and by every viewport.
export const scenarios = {
  moon: [14, '#b8ccff', 'Mondgravitation', 'Moon gravity', 'Springen und schweben', 'Jump and float'],
  ducks: [11, '#ffe35a', 'Entenparade', 'Duck parade', 'Weich den Enten aus', 'Dodge the ducks'],
  aliens: [9, '#69ffb7', 'Aliens', 'Aliens', 'Vorsicht, Traktorstrahl', 'Dodge the tractor beams'],
  ice: [10, '#72ecff', 'Glatteis', 'Black ice', 'Zum Bremsen gegenlenken', 'Steer against the slide'],
  dinosaurs: [7, '#ffb444', 'Dinosaurier', 'Dinosaurs', 'Spring über die Welle', 'Jump over the wave'],
  slowMo: [9, '#96acff', 'Zeitblase', 'Time bubble', 'Langsame Projektile', 'Slow projectiles'],
  gust: [10, '#aaffdf', 'Sturmfront', 'Crosswind', 'Gegen den Wind laufen', 'Run into the wind'],
  jelly: [12, '#ff87c3', 'Wackelpudding', 'Jelly traps', 'Pfützen bremsen dich', 'Puddles slow you down'],
  geysers: [11, '#5ef2ff', 'Geysire', 'Geysers', 'Wasserfontänen als Lift', 'Ride the jets'],
  rush: [10, '#ffad56', 'Zuckerrausch', 'Sugar rush', 'Alle sprinten', 'Everyone sprints'],
  vortex: [10, '#cc90ff', 'Saugkrake', 'Vacuum squid', 'Raus aus dem Sog', 'Escape the pull'],
  jackpot: [8, '#ffe273', 'Jackpot', 'Jackpot', 'Gratis-Spezialmunition', 'Free special ammo'],
}
export const eventIds = Object.keys(scenarios)
export const eventName = (id) => tr(scenarios[id][2], scenarios[id][3])
export const eventHint = (id) => tr(scenarios[id][4], scenarios[id][5])
export const gaps = [
  [7, 14],
  [4, 7],
  [18, 30],
]
export const enabledEvents = (s) => eventIds.filter((id) => s[id] && (id !== 'jackpot' || s.specialAmmo))

export function initParty(s) {
  s.cratesOn ??= true
  s.gadgets ??= true
  s.specialAmmo ??= true
  s.shuffle ??= true
  s.pace ??= 0
  if (s.moon === undefined) {
    for (const id of eventIds) s[id] ??= true
    s.requested = 'moon'
  }
  if (!s.director && ['pause', 'play'].includes(s.mode)) startDirector(s)
}

function nextCue(s, base, first = false) {
  const d = s.director,
    ids = enabledEvents(s)
  // The underwater world is the scenario: nothing else takes over during the round.
  if (!ids.length || underwater(s.activeArena)) return null
  let choices = ids.filter((id) => !d.played.includes(id))
  if (!choices.length) {
    d.played = []
    choices = ids.filter((id) => id !== d.last || ids.length === 1)
  }
  const id = ids.includes(s.requested) ? s.requested : choices[Math.floor(Math.random() * choices.length)]
  const [lo, hi] = gaps[s.pace || 0]
  const wait = first ? 6 + Math.random() * 4 : lo + Math.random() * (hi - lo)
  const start = base + wait
  return { id, start, end: start + scenarios[id][0], seed: Math.floor(Math.random() * 10000) }
}
export function startDirector(s) {
  s.director = { played: [], current: null }
  s.director.next = nextCue(s, s.time, true)
  s.gravityScale = s.flightScale = 1
}

// Replanning from pause preserves a running event unless it was explicitly disabled.
export function replan(s) {
  if (!enabledEvents(s).includes(s.requested)) s.requested = null
  if (s.mode !== 'pause') return
  const d = s.director
  if (d.current && !enabledEvents(s).includes(d.current.id)) d.current = null
  d.next = nextCue(s, d.current?.end ?? s.time)
}

export function tickDirector(s, sound) {
  const d = s.director
  if (d.current && s.time >= d.current.end) d.current = null
  if (d.next && s.time >= d.next.start) {
    const cue = d.next
    d.current = s.time < cue.end ? cue : null
    d.last = cue.id
    d.played.push(cue.id)
    s.requested = null
    d.next = nextCue(s, Math.max(cue.end, s.time))
    if (d.current) sound('join')
  }
  if (d.next && !d.next.warned && s.time >= d.next.start - 3) {
    d.next.warned = true
    sound('click')
  }
}

export function showCue(el, s) {
  const d = s.director
  const current = d?.current
  const cue = current ?? d?.next
  const visible = s.mode === 'play' && !!cue && (current || cue.start - s.time <= 3)
  el.hidden = !visible
  if (!visible) return
  const left = (current ? cue.end : cue.start) - s.time
  const seconds = Math.max(1, Math.ceil(left))
  const key = cue.start + '-' + seconds + '-' + !!current
  if (el.dataset.key !== key) {
    el.dataset.key = key
    el.style.setProperty('--tone', scenarios[cue.id][1])
    el.firstElementChild.textContent = eventName(cue.id) + (current ? ' · ' : ' in ') + seconds + 's'
    el.lastElementChild.textContent = eventHint(cue.id)
  }
  el.style.setProperty('--left', Math.min(1, left / (current ? cue.end - cue.start : 3)))
}
