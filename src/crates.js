import { arsenal } from './arsenal.js'
import { tr, word } from './language.js'
import { lanes } from './lanes.js'
import { plates } from './routes.js'
import { underwater } from './layouts/index.js'
import { cast, free, refuges, solids } from './world.js'
import { themeName } from './themeWeapons.js'

const tiers = [
  ['#ccd5eb', 'Normal', 'Standard'],
  ['#52d9ff', 'Selten', 'Rare'],
  ['#eb88ff', 'Episch', 'Epic'],
  ['#ffd361', 'Legendär', 'Legendary'],
]
const perks = {
  fast: ['Feuerrate +25%', 'Fire rate +25%'],
  light: ['Lauftempo +20%', 'Move speed +20%'],
  coil: ['Haken −40%', 'Hook cooldown −40%'],
  leap: ['Absprung +15%', 'Jump speed +15%'],
  jet: ['Projektiltempo +40%', 'Shot speed +40%'],
  bank: ['Abpraller +1', 'Bounce +1'],
}
export const traitName = (k) => tr(...perks[k])
export const traitColor = (mods) => tiers[mods.length][0]
const pick = (list, rng) => list.splice(Math.floor(rng() * list.length), 1)[0]
export function rollCrate(s, rng = Math.random) {
  const pool = arsenal
    .map((_, i) => i)
    .filter((i) => !arsenal[i].melee && !s.crates.some((c) => c.weapon === i))
  const weapon = s.gunGame ? null : pick(pool, rng)
  // Gun Game rolls must also work on the melee stage.
  const allowed = Object.keys(perks).filter(
    // There is no grapple underwater, so its perk would do nothing.
    (k) => (!s.gunGame || !['jet', 'bank'].includes(k)) && !(k === 'coil' && underwater(s.activeArena)),
  )
  const draw = rng()
  const mods = Array.from({ length: draw < 0.12 ? 3 : draw < 0.44 ? 2 : 1 }, () => pick(allowed, rng))
  return { weapon, mods }
}

export function startCrates(s) {
  s.crates = []
  s.nextCrate = s.time
  if (s.cratesOn) for (let i = 0; i < 2; i++) spawnCrate(s)
}
function spawnCrate(s) {
  const { boosts, jumps } = lanes[s.activeArena]
  const keep = [...boosts, ...jumps, ...plates(s.activeArena)]
  const open = refuges.filter(
    ([x, z]) =>
      free(x, z) &&
      !solids.some(
        ([u, v, w, d, , base = 0]) =>
          base < 1.14 && Math.abs(x - u) < w * 0.5 + 0.97 && Math.abs(z - v) < d * 0.5 + 0.72,
      ) &&
      !s.props?.objects.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 1.12) &&
      keep.every(([u, v]) => Math.hypot(u - x, v - z) > 3.45) &&
      s.pickups.every((o) => o.y || Math.hypot(o.x - x, o.z - z) > 2.1) &&
      s.players.every((p) => Math.hypot(p.x - x, p.z - z) > 3) &&
      s.crates.every((c) => Math.hypot(c.x - x, c.z - z) > 7),
  )
  if (!open.length) {
    s.nextCrate = s.time + 1
    return
  }
  const [x, z] = pick(open, Math.random)
  const crate = { ...rollCrate(s), x, z, born: s.time, until: s.time + 24 + Math.random() * 10 }
  s.crates.push(crate)
  s.nextCrate = s.time + 3 + Math.random() * 3
}
export function tickCrates(s) {
  if (!s.cratesOn) return
  if (!s.crates) startCrates(s)
  if (s.crates.some((c) => c.until <= s.time)) s.crates = s.crates.filter((c) => c.until > s.time)
  if (s.crates.length < 4 && s.nextCrate <= s.time) spawnCrate(s)
}
export function nearbyCrate(s, p) {
  if (!s.cratesOn || p.dead || p.down || p.out || p.y > 1.3) return
  return s.crates?.find(
    (c) =>
      Math.hypot(c.x - p.x, c.z - p.z) <= 2.15 && cast(p, c.x - p.x, c.z - p.z, 1, -p.y, p.y + 0.85) >= 1,
  )
}
// X is shared with portals. A held press cannot swap back on the next frame.
export function trade(s, p, a, sound) {
  if (!a.warp || p.warpHeld) return false
  const crate = nearbyCrate(s, p)
  if (!crate) return false
  p.warpHeld = true
  const index = s.crates.indexOf(crate)
  if (crate.lock > s.time) return true
  if (s.gunGame) {
    s.crates.splice(index, 1)
  } else {
    // New objects keep recorded killcam snapshots immutable.
    s.crates[index] = {
      ...crate,
      weapon: p.weapon,
      mods: p.mods || [],
      until: s.time + 15,
      lock: s.time + 0.25,
    }
    p.weapon = crate.weapon
    p.cool = Math.max(0.22, p.cool)
    p.draw = 0
    p.zoom = false
  }
  p.mods = crate.mods
  p.pickup = s.gunGame ? tr('Bonus aktiv', 'Bonus active') : word(arsenal[p.weapon].name)
  p.got = s.time
  sound('join')
  return true
}
export function crateHint(el, s, p, clip) {
  const crate = clip ? null : nearbyCrate(s, p)
  el.hidden = !crate
  if (!crate) return
  const [tint, de, en] = tiers[crate.mods.length]
  const gun = s.gunGame ? p.weapon : crate.weapon
  const base = word(arsenal[gun].name),
    themed = themeName(s.theme, gun)
  const name = themed && themed !== base ? themed + ' (' + base + ')' : base
  const action = s.gunGame ? tr('Bonus nehmen', 'Take bonus') : tr('Tauschen', 'Swap')
  const details = crate.mods.map(traitName).join(' · ')
  const line = '[X] ' + action + ' · ' + name + ' · ' + tr(de, en) + (details ? '\n' + details : '')
  if (el.textContent !== line) {
    el.style.color = tint
    el.textContent = line
  }
}

export function crateModels(T, scene) {
  // Four lacquered cases, brass locks and hovering rarity diamonds, in one draw.
  const mesh = new T.InstancedMesh((scene.userData.reef ? new T.IcosahedronGeometry(0.55, 1) : new T.BoxGeometry()), new T.MeshBasicMaterial(), 112)
  const transform = new T.Object3D(),
    tint = new T.Color()
  mesh.count = 0
  mesh.frustumCulled = false
  scene.add(mesh)
  return (s) => {
    mesh.count = 0
    for (const c of s.crates || []) {
      const glow = traitColor(c.mods)
      const age = Math.max(0, s.time - c.born)
      const y = 0.08 * (1 - Math.min(1, age * 3))
      function part(x, h, z, w, t, d, color, spin = 0, tilt = 0) {
        transform.position.set(c.x + x, h + y, c.z + z)
        transform.scale.set(w, t, d)
        transform.rotation.set(0, spin, tilt)
        transform.updateMatrix()
        mesh.setMatrixAt(mesh.count, transform.matrix)
        mesh.setColorAt(mesh.count++, tint.set(color))
      }
      part(0, 0.14, 0, 1.58, 0.22, 1.12, '#15112e')
      part(0, 0.45, 0, 1.49, 0.53, 1.06, '#423663')
      part(0, 0.69, 0, 1.62, 0.105, 1.11, glow)
      part(0, 0.85, 0, 1.58, 0.23, 1.08, '#292442')
      part(0, 1, 0, 1.25, 0.12, 0.87, '#514882')
      for (const k of [-1, 1]) {
        part(k * 0.52, 0.59, 0, 0.135, 0.96, 1.135, '#161135')
        part(k * 0.52, 1.075, 0, 0.135, 0.035, 0.92, glow)
        part(0, 0.64, k * 0.59, 0.37, 0.38, 0.09, '#f8ae43')
        part(0, 0.61, k * 0.65, 0.1, 0.17, 0.045, '#391636')
        part(k * 0.805, 0.47, 0, 0.025, 0.11, 0.5, glow)
        part(k * 0.695, 0.35, 0, 0.11, 0.35, 1.11, '#ed9339')
      }
      const top = 1.69 + 0.11 * Math.sin(age * 3),
        turn = age * 1.6
      for (let j = 0; j < Math.max(1, c.mods.length); j++) {
        const offset = (j - (Math.max(1, c.mods.length) - 1) * 0.5) * 0.49
        part(
          offset * Math.cos(turn),
          top,
          -offset * Math.sin(turn),
          0.29,
          0.29,
          0.29,
          glow,
          turn,
          Math.PI / 4,
        )
      }
      part(0, 0.04, 0, 1.95, 0.055, 1.42, glow)
    }
    mesh.visible = mesh.count > 0
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
