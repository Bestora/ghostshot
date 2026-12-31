import { ammoTypes, arsenal } from './arsenal.js'

const ammoColors = Object.fromEntries(ammoTypes.map(({ id, color }) => [id, color]))
const flavors = ['#ff88bd', '#fff1ae', '#71f6c1']

export function pufferRadius(r) {
  return Math.min(1.3, 0.26 + (arsenal[r.weapon].range - r.remaining) * 0.083)
}

// These shapes use the shared instanced tracer mesh even in four-player mode.
const spectrum = ['#ff4a91', '#ffbc45', '#d2ff54', '#40fbff', '#ae75ff']
const strandColor = (shot) => (shot.strand < 0 ? '#ff5abc' : '#52fcff')

export function wildTrail(t, gun, owner, frac, bar) {
  let color = owner,
    thickness
  if (t.ammo) {
    color = ammoColors[t.ammo]
    thickness = 0.11
  } else if (gun.swarm) thickness = 0.056
  else if (gun.prism) {
    color = spectrum[t.shard] || '#fff8ce'
    thickness = t.shard == null ? 0.145 : 0.065
  } else if (gun.saw) {
    color = t.returning ? '#fbbc3e' : owner
    thickness = 0.19
  } else if (gun.helix) {
    color = strandColor(t)
    thickness = 0.097
  } else if (gun.flipper) {
    color = frac > 0.79 ? '#fffb68' : owner
    thickness = 0.109
  } else if (gun.comet) {
    color = frac > 0.84 ? '#fff3a3' : frac > 0.56 ? '#ff9920' : '#e73357'
    thickness = 0.29 * frac
  } else if (gun.puffer) {
    color = '#54ddff'
    thickness = 0.14
  } else if (gun.frog) {
    color = frac > 0.62 ? '#bcff6a' : '#38d07e'
    thickness = 0.12
  } else if (gun.scoops) {
    color = flavors[t.scoop]
    thickness = 0.15
  } else if (gun.popcorn) {
    color = t.kernel == null ? '#f6454e' : '#ffdf95'
    thickness = t.kernel == null ? 0.17 : 0.06
  } else if (gun.plunger) {
    color = '#ff6451'
    thickness = 0.09
  } else return false
  const w = thickness * Math.sqrt(frac)
  bar(t.x, t.y, t.z, t.tx, t.ty, t.tz, w, gun.saw ? w * 0.26 : w, color, 0.3 + 0.7 * frac)
  return true
}

function saw(r, col, time, bar) {
  const edge = r.returning ? '#ff8736' : '#e9ff88'
  const { x, y, z } = r
  for (let i = 0; i < 10; i++) {
    const theta = (i * Math.PI) / 5 + time * 16
    const a = Math.cos(theta),
      b = Math.sin(theta)
    // Tilt the disk so its spinning teeth read even when seen from eye level.
    const tip = 0.9
    bar(x, y, z, x + a * 0.69, y + b * 0.18, z + b * 0.68, 0.34, 0.085, col)
    bar(
      x + a * 0.56,
      y + b * 0.15,
      z + b * 0.55,
      x + a * tip - b * 0.14,
      y + b * 0.24,
      z + b * tip + a * 0.14,
      0.14,
      0.077,
      edge,
    )
  }
  bar(x, y, z - 0.1, x, y, z + 0.1, 0.21, 0.18, '#fffbd9')
}

function puffer(r, col, time, stem, bar) {
  const u = pufferRadius(r)
  stem(-0.74 * u, 0.74 * u, 0.96 * u, 0.96 * u, '#ffb73b')
  stem(-0.45 * u, 0.45 * u, 1.42 * u, 1.42 * u, '#ffe868')
  stem(-0.87 * u, -0.73 * u, 0.51 * u, 0.22 * u, '#fa7277')
  stem(0.7 * u, 1.18 * u, 0.27 * u, 0.55 * u, col)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + time * 1.7
    const x = Math.cos(a) * u,
      y = Math.sin(a) * u
    bar(r.x + x * 0.62, r.y + y * 0.62, r.z, r.x + x, r.y + y, r.z, 0.13 * u, 0.13 * u, '#fffcdd')
  }
}

function plunger(r, col, time, stem, bar) {
  stem(-0.05, 0.1, 0.56, 0.56, '#ec3747')
  stem(0.09, 0.28, 0.39, 0.39, '#b21f53')
  stem(0.25, 0.88, 0.095, 0.095, '#ffcb71')
  stem(0.78, 1, 0.13, 0.13, col)
  if (r.fuse != null) {
    // A shrinking dial around the fuse shows when the charge will burst.
    const n = Math.ceil(r.fuse * 12)
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / 6 + time * 2
      const x = r.x + Math.cos(a) * 0.55,
        y = r.y + Math.sin(a) * 0.55
      bar(x, y, r.z - 0.12, x, y, r.z + 0.12, 0.13, 0.13, n > 4 ? '#ffe897' : '#ff4139')
    }
  }
}

export function wildProjectile(r, gun, col, time, stem, bar) {
  if (gun.puffer) puffer(r, col, time, stem, bar)
  else if (gun.frog) {
    stem(-0.26, 0.25, 0.43, 0.32, '#7ce856')
    stem(-0.18, 0.18, 0.48, 0.39, col)
    const stretch = 0.08 + Math.max(0, r.vy) * 0.022
    for (const dir of [-1, 1]) {
      const x = r.x + dir * 0.17
      bar(x, r.y + 0.21, r.z - 0.06, x, r.y + 0.21, r.z + 0.06, 0.16, 0.17, '#ffffcf')
      bar(x, r.y + 0.23, r.z - 0.082, x, r.y + 0.23, r.z + 0.08, 0.08, 0.096, '#202036')
      bar(x, r.y - 0.05, r.z, x + dir * 0.17, r.y - 0.1 - stretch, r.z, 0.14, 0.12, '#69df57')
    }
  } else if (gun.scoops) {
    stem(-0.19, 0.19, 0.3, 0.3, flavors[r.scoop])
    stem(-0.13, 0.14, 0.42, 0.42, flavors[r.scoop])
    stem(0.12, 0.27, 0.25, 0.25, col)
    stem(-0.24, -0.17, 0.14, 0.14, '#ff4353')
  } else if (gun.popcorn) {
    if (r.kernel == null) {
      stem(-0.31, 0.31, 0.29, 0.29, '#fff5b9')
      stem(-0.2, 0.2, 0.4, 0.4, '#ffb537')
      stem(-0.06, 0.06, 0.43, 0.43, col)
    } else {
      stem(-0.14, 0.14, 0.17, 0.17, '#ffc035')
      stem(-0.05, 0.08, 0.26, 0.25, '#fff3c9')
    }
  } else if (gun.plunger) plunger(r, col, time, stem, bar)
  else if (gun.swarm) {
    stem(-0.26, -0.1, 0.095, 0.095, '#fbffae')
    stem(-0.1, 0.24, 0.17, 0.17, col)
    stem(0.13, 0.25, 0.36, 0.066, '#ffb32f')
    stem(0.25, 0.51 + 0.1 * Math.sin(time * 56), 0.087, 0.087, '#fff4c2')
  } else if (gun.prism) {
    const shard = r.shard != null
    const size = shard ? 0.14 : 0.32
    stem(-size * 1.6, size * 1.6, size * 0.36, size * 0.36, '#ffffff')
    stem(-size * 0.83, size * 0.83, size * 0.66, size * 0.66, col)
    stem(-size * 0.44, size * 0.44, size, size, spectrum[r.shard] || '#ffe8f9')
  } else if (gun.saw) saw(r, col, time, bar)
  else if (gun.helix) {
    stem(-0.28, 0.21, 0.11, 0.11, col)
    stem(-0.12, 0.12, 0.2, 0.2, strandColor(r))
    stem(-0.06, 0.06, 0.23, 0.23, '#fffdf9')
  } else if (gun.flipper) {
    const hot = gun.bounces - r.bounces
    stem(-0.26, 0.26, 0.28, 0.28, '#fffcdc')
    stem(-0.16, 0.16, 0.4, 0.4, col)
    stem(-0.075, 0.075, 0.47, 0.47, hot > 2 ? '#ff6433' : '#ffeb38')
    // A rotating set of little stars grows with each bounce.
    for (let i = 0; i < hot; i++) {
      const a = time * 8 + (i * 2 * Math.PI) / hot
      const x = r.x + Math.cos(a) * 0.35,
        y = r.y + Math.sin(a) * 0.35
      bar(x, y, r.z - 0.044, x, y, r.z + 0.044, 0.09, 0.09, '#fff8a5')
    }
  } else if (gun.comet) {
    stem(-0.38, 0.35, 0.41, 0.41, '#fffebd')
    stem(-0.23, 0.29, 0.59, 0.59, '#ff9b27')
    stem(-0.13, 0.1, 0.65, 0.65, col)
    stem(0.31, 0.97, 0.34, 0.34, '#fff066')
    const speed = Math.hypot(r.vx, r.vy, r.vz)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + time * 5
      const t = (time * 2.6 + i / 9) % 1
      const offset = (0.25 + t * 1.65) / speed
      const x = r.x - offset * r.vx + (0.31 + t * 0.23) * Math.cos(a)
      const y = r.y - offset * r.vy + (0.31 + t * 0.23) * Math.sin(a)
      const z = r.z - offset * r.vz + (0.31 + t * 0.23) * Math.cos(a)
      const w = (1 - t) * 0.12
      bar(
        x,
        y,
        z,
        x - r.vx * 0.011,
        y - r.vy * 0.011,
        z - r.vz * 0.011,
        w,
        w,
        i % 2 ? '#ff5c39' : '#fff3a7',
      )
    }
  } else return false
  return true
}
