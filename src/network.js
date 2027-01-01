import { openTransport } from './transport.js'
import { deflateSync, inflateSync } from 'fflate'
import { nextLook, lookNames } from './art.js'
import { maps } from './themes/index.js'

export async function connect(s, invite) {
  const n = (s.net = {
    host: !invite,
    peers: new Map(),
    sounds: {},
    round: 0,
    seq: 0,
    last: performance.now(),
    next: 0,
    dx: 0,
    dy: 0,
  })
  try {
    await openTransport(n, invite, {
      join(peerId) {
        if (s.net !== n) return
        const current = n.peers.get(peerId)
        if (current) return n.send(peerId, { input: { seat: current.seat } })
        const seat = s.slots.indexOf(null)
        if (s.mode !== 'lobby' || seat < 0) {
          n.send(peerId, { input: s.mode === 'lobby' ? 'full' : 'running' })
          return
        }
        s.slots[seat] = 'remote'
        n.peers.set(peerId, { seat, pending: [] })
        n.changed = true
        n.next = 0
        n.send(peerId, { input: { seat } })
      },
      leave(peerId) {
        if (s.net !== n) return
        if (peerId === n.server) n.error = 'lost'
        if (!n.host || !n.peers.has(peerId)) return
        const { seat } = n.peers.get(peerId)
        n.peers.delete(peerId)
        n.loading?.delete(peerId)
        s.slots[seat] = null
        if (s.mode !== 'lobby') {
          const player = s.players.find((p) => p.id === seat)
          if (player) player.source = 'bot'
          n.lost = seat
        }
        n.changed = true
      },
      control(peerId, data) {
        if (s.net !== n) return
        if (n.host) {
          const peer = n.peers.get(peerId)
          if (peer) {
            if (data?.round === n.round && data.pad) n.loading?.delete(peerId)
            receiveControls(s, n, peer, data)
          }
        } else {
          if (data === 'full' || data === 'running') n.error = data
          else if (Number.isInteger(data?.seat) && data.seat >= 0 && data.seat < 4) {
            n.seat = data.seat
            n.server = peerId
          }
        }
      },
      world(data) {
        n.buffer = data
        n.last = performance.now()
      },
    })
  } catch {
    n.error = 'failed'
  }
}

export function disconnect(s) {
  const n = s.net
  s.net = null
  if (n) {
    n.closed = true
    n.close?.()
  }
  if (n?.host) s.slots = s.slots.map((v) => (v === 'remote' ? null : v))
}

const axes = ['forward', 'side', 'turn', 'look']
const buttons = ['fire', 'jump', 'slide', 'hook', 'secondary', 'warp', 'echo', 'switch', 'zoom']
const bounded = (x, limit = 1) => (Number.isFinite(x) ? Math.min(limit, Math.max(-limit, x)) : 0)
function receiveControls(s, n, peer, data) {
  if (!data || typeof data !== 'object') return
  if (Number.isSafeInteger(data.ack) && data.ack <= n.seq)
    peer.pending = peer.pending.filter((seq) => seq > data.ack)
  if (data.skin && s.mode === 'lobby') {
    s.skins[peer.seat] = nextLook(s.skins[peer.seat], data.skin === -1 ? -1 : 1)
    n.changed = true
    n.next = 0
  }
  if (data.round !== n.round || s.mode !== 'play') return
  if (data.pause) n.pause = true
  if (!data.pad) return
  const pad = {}
  for (const key of axes) pad[key] = bounded(data[key])
  for (const key of buttons) pad[key] = data[key] === true || data[key] === 1
  pad.choice = [1, 2, 3].includes(data.choice) ? data.choice : 0
  // Latch short button taps and integrate relative mouse motion until the next tick.
  peer.tap ??= {}
  for (const key of [...buttons, 'choice']) if (pad[key]) peer.tap[key] = pad[key]
  peer.dx = bounded((peer.dx || 0) + bounded(data.dx, 3), 3)
  peer.dy = bounded((peer.dy || 0) + bounded(data.dy, 2), 2)
  peer.pad = pad
  peer.at = performance.now()
}

export function remoteControls(s, p) {
  const peer = Array.from(s.net.peers.values()).find((o) => o.seat === p.id)
  if (!peer?.pad || performance.now() - peer.at > 450) return {}
  p.yaw += peer.dx
  p.pitch += peer.dy
  const pad = { ...peer.pad, ...peer.tap }
  peer.tap = null
  peer.dx = peer.dy = 0
  return pad
}

export function guestSend(n, data) {
  if (n.server) n.send(n.server, { input: { ...data, round: n.round, ack: n.seq } })
}
export function transmitPad(n, pad, now) {
  const mark = JSON.stringify(pad)
  const pressed = buttons.map((k) => +!!pad[k]).join('') + (pad.choice || 0)
  if (
    pressed === n.buttons &&
    (now < n.nextAxis || (!n.dx && !n.dy && mark === n.lastPad && now < n.next))
  )
    return
  n.buttons = pressed
  n.nextAxis = now + (n.direct(n.server) ? 16 : 35)
  guestSend(n, { ...pad, pad: true, dx: n.dx, dy: n.dy })
  n.dx = n.dy = 0
  n.lastPad = mark
  n.next = now + 100
}

// Explicit wire format. Never serialize the browser session, peer objects, controller
// identifiers, raw keyboard events, WebGL resources or the growing replay buffer.
const base = ['mode', 'arena', 'skins', 'nextMode', 'impact']
const match = [
  ...base,
  'time',
  'activeArena',
  'goal',
  'horde',
  'rogue',
  'gunGame',
  'visibility',
  'cratesOn',
  'crates',
  'gadgets',
  'specialAmmo',
  'pickups',
  'decoys',
  'shocks',
  'blast',
  'traces',
  'shots',
  'director',
  'winner',
  'players',
  'props',
]
const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k]]))
export function saveLocal(s) {
  return pick(s, [...match, 'theme', 'slots', 'history', 'film', 'unlock'])
}
const encoder = new TextEncoder()
const decoder = new TextDecoder()
function encode(key, value) {
  if (typeof value !== 'number') return value
  if (value === Infinity) return '+inf'
  if (value === -Infinity) return '-inf'
  return Number.isInteger(value) ? value : Math.round(value * 10000) / 10000
}
function snapshot(s, n) {
  const world = pick(s, s.mode === 'lobby' ? base : match)
  world.slots = s.slots.map((v) => (v === null || v === 'bot' ? v : 'human'))
  if (world.players)
    world.players = world.players.map((p) => ({ ...p, source: p.source === 'bot' ? 'bot' : 'human' }))
  // Leaves are placed deterministically. Only their lift varies.
  if (world.props)
    world.props = {
      version: s.props.version,
      objects: s.props.objects,
      leaves: s.props.leaves.map(({ lift }) => lift),
    }
  return deflateSync(
    encoder.encode(
      JSON.stringify(
        {
          world,
          round: n.round,
          seq: ++n.seq,
          sounds: n.sounds,
        },
        encode,
      ),
    ),
    { level: 1 },
  )
}

export function broadcast(s, n, now) {
  if (n.mode !== s.mode) {
    if (s.mode !== 'play') n.sounds = {}
    n.mode = s.mode
    n.next = 0
    for (const peer of n.peers.values()) {
      peer.pad = peer.tap = null
      peer.dx = peer.dy = 0
    }
  }
  if (!n.peers.size || now < n.next) return
  // Keep slow links from queuing seconds of stale frames. Pauses, results and
  // lobby heartbeats keep flowing even after a stalled guest returns.
  const targets = []
  for (const [id, peer] of n.peers) {
    if (!n.direct(id) && s.mode === 'play' && now - peer.sent < 62) continue
    if (peer.busy || (peer.pending.length >= 8 && now - peer.sent < 500)) continue
    targets.push([id, peer])
  }
  if (!targets.length) return
  const data = snapshot(s, n)

  n.next = now + (s.mode === 'play' && !n.loading?.size ? 1000 / 32 : 300)
  for (const [id, peer] of targets) {
    peer.pending.push(n.seq)
    if (peer.pending.length > 8) peer.pending.shift()
    peer.busy = true
    peer.sent = now
    n.send(id, data)?.finally(() => {
      peer.busy = false
    })
  }
}

export function receiveWorld(n) {
  const raw = inflateSync(n.buffer, { out: (n.scratch ??= new Uint8Array(256 * 1024)) })
  n.buffer = null
  const {
    world: w,
    round,
    seq,
    sounds,
  } = JSON.parse(decoder.decode(raw), (_, v) => (v === '+inf' ? Infinity : v === '-inf' ? -Infinity : v))
  if (
    !['play', 'pause', 'end', 'lobby'].includes(w.mode) ||
    !Number.isSafeInteger(seq) ||
    !Number.isSafeInteger(round) ||
    !['gun', 'classic', 'rogue', 'horde'].includes(w.nextMode) ||
    !Number.isInteger(w.arena) ||
    !maps[w.arena] ||
    !Array.isArray(w.skins) ||
    w.skins.length !== 4 ||
    !w.skins.every((i) => Number.isInteger(i) && lookNames[i]) ||
    !Array.isArray(w.slots) ||
    w.slots.length !== 4 ||
    w.slots[n.seat] !== 'human'
  )
    throw Error('Invalid lobby')
  const world = pick(w, w.mode === 'lobby' ? base : match)
  world.slots = w.slots
  if (w.mode !== 'lobby') {
    if (
      (w.mode === 'end' && !w.horde && !Number.isInteger(w.winner)) ||
      !Array.isArray(w.players) ||
      w.players.length > 4 ||
      !w.players.some((p) => p.id === n.seat) ||
      !w.players.every(
        (p) => Number.isInteger(p.id) && p.id >= 0 && p.id < 4 && Number.isFinite(p.score),
      ) ||
      !Number.isInteger(w.activeArena) ||
      !maps[w.activeArena]
    )
      throw Error('Invalid match')
    world.theme = maps[w.activeArena].key
    for (const p of world.players)
      p.source = p.id === n.seat ? (n.pad ?? 'keys') : p.source === 'bot' ? 'bot' : 'human'
  }
  const last = n.seq
  n.seq = seq
  n.round = round
  if (world.mode !== 'play') guestSend(n, {})
  return {
    world,
    // Preserve each cue until all guests have had a chance to hear it, even when
    // the WebSocket and direct links deliver at different frame rates.
    sounds: ['click', 'jump', 'shot', 'echo', 'join', 'hit'].filter((key) => sounds[key] > last),
  }
}
