import { cast } from './world.js'
import { centre } from './mobility.js'
import { shoot } from './flight.js'

export const gadgets = [
  {
    id: 'frag',
    name: 'Granate',
    color: '#ff875f',
    symbol: ['0000110', '0011111', '0001000', '0111110', '1101111', '1111111', '0111110'],
  },
  {
    id: 'shock',
    name: 'Druckwelle',
    color: '#69ffd4',
    symbol: ['0001000', '0001000', '0101010', '1010101', '0101010', '0001000', '0001000'],
  },
  {
    id: 'decoy',
    name: 'Köder',
    color: '#ff86fe',
    symbol: ['0111000', '1111100', '1010100', '1111101', '1010101', '0000001', '0010101'],
  },
]
export function tickGadgets(s) {
  s.decoys = (s.decoys || []).filter((o) => o.until > s.time)
  s.shocks = (s.shocks || []).filter((o) => o.until > s.time)
}

export function useGadget(s, p, a, sound) {
  const press = a.secondary && !p.secondaryHeld
  p.secondaryHeld = !!a.secondary
  if (!press || !s.gadgets || !p.item) return
  const id = p.item
  p.item = null
  p.got = -Infinity
  p.immune = 0
  const point = { id: p.id, x: p.x, y: p.y, z: p.z, start: s.time }
  if (id === 'frag') {
    // Use the physical grenade arc without consuming a main-weapon charge.
    shoot(s, { ...p, weapon: 8, rounds: 0, mods: [] })
    s.shots.at(-1).secondary = true
    p.lastFire = s.time
    sound('shot')
  } else if (id === 'shock') {
    s.shocks.push({ ...point, until: s.time + 0.46 })
    for (const o of s.horde?.enemies || s.players) {
      if (o === p || o.dead || o.immune || o.down || o.out) continue
      const x = o.x - p.x,
        z = o.z - p.z,
        y = centre(o) - centre(p)
      if (Math.hypot(x, z, y) > 7 || cast(p, x, z, 1, y, centre(p)) < 1) continue
      if (s.horde) {
        o.stunnedUntil = s.time + (o.boss ? 0.8 : 2)
        continue
      }
      const d = Math.hypot(x, z)
      o.carryX = 18 * (d ? x / d : Math.sin(p.yaw))
      o.carryZ = 18 * (d ? z / d : -Math.cos(p.yaw))
      o.vy = 8
      o.grounded = false
      o.lock = 0.26
      o.hook = null
    }
    sound('hit')
  } else {
    s.decoys.push({ ...point, until: s.time + 5 })
    sound('echo')
  }
}

// A clone uses its owner's actual sprite and never participates in collision or scoring.
export function gadgetModels(T, scene, actors, players) {
  const models = players.map((p, i) => {
    const fake = new T.Sprite(actors[i].spirit.material)
    fake.scale.set(2.45, 2.15, 1)
    const wave = new T.Mesh(
      new T.RingGeometry(0.94, 1, 48),
      new T.MeshBasicMaterial({
        color: '#69ffd4',
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    )
    wave.rotation.x = -Math.PI / 2
    fake.visible = wave.visible = false
    scene.add(fake, wave)
    return { id: p.id, fake, wave }
  })
  return (s) => {
    for (const { id, fake, wave } of models) {
      const lure = s.decoys?.find((o) => o.id === id)
      fake.visible = !!lure
      if (lure) fake.position.set(lure.x, lure.y + 1 + Math.sin((s.time - lure.start) * 7) * 0.07, lure.z)
      const burst = s.shocks?.find((o) => o.id === id)
      wave.visible = !!burst
      if (burst) {
        const t = Math.max(0, Math.min(1, (s.time - burst.start) / 0.46))
        wave.position.set(burst.x, burst.y + 0.4, burst.z)
        wave.scale.setScalar(7 * (1 - (1 - t) ** 2))
        wave.material.opacity = 1 - t
      }
    }
  }
}
