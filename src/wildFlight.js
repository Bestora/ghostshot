// These shapes use the shared instanced tracer mesh even in four-player mode.
const spectrum = ['#ff4a91', '#ffbc45', '#d2ff54', '#40fbff', '#ae75ff']
const strandColor = (shot) => (shot.strand < 0 ? '#ff5abc' : '#52fcff')

export function wildTrail(t, gun, owner, frac, bar) {
  let color = owner,
    thickness
  if (gun.swarm) thickness = 0.056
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
    const tip = 0.59
    bar(x, y, z, x + a * 0.46, y + b * 0.16, z + b * 0.45, 0.24, 0.085, col)
    bar(
      x + a * 0.38,
      y + b * 0.135,
      z + b * 0.37,
      x + a * tip - b * 0.09,
      y + b * 0.21,
      z + b * tip + a * 0.09,
      0.1,
      0.077,
      edge,
    )
  }
  bar(x, y, z - 0.1, x, y, z + 0.1, 0.21, 0.18, '#fffbd9')
}

export function wildProjectile(r, gun, col, time, stem, bar) {
  if (gun.swarm) {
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
