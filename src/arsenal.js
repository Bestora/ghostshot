// All weapons share the same world units, but have different fire patterns.
export const arsenal = [
  { name: 'Pulsar', delay: 0.71, range: 23, speed: 27 },
  { name: 'Fächer', delay: 0.94, range: 15, speed: 30, spread: 0.26, pellets: 7 },
  { name: 'Wirbel', delay: 0.15, range: 27, speed: 32, spread: 0.11 },
  { name: 'Lanze', delay: 1.04, range: 60, speed: 61, scope: true },
  { name: 'Rakete', delay: 1.12, range: 60, speed: 16, blast: 3.4, rocket: true },
  { name: 'Klinge', delay: 0.46, range: 2.8, melee: true },
  { name: 'Bogen', delay: 0.31, range: 55, speed: 14, gravity: 10, bow: true },
  { name: 'Diskus', delay: 0.59, range: 55, speed: 21, bounces: 3 },
  { name: 'Granate', delay: 1.23, range: 35, speed: 15, gravity: 15, blast: 2.95 },
  { name: 'Schwarm', delay: 1.04, range: 32, speed: 14, swarm: true },
  { name: 'Prisma', delay: 0.93, range: 42, speed: 26, prism: true },
  { name: 'Säge', delay: 0.52, range: 30, speed: 28, saw: true, hitRadius: 1.3 },
  { name: 'Doppelhelix', delay: 0.46, range: 33, speed: 24, helix: true },
  { name: 'Flipper', delay: 0.84, range: 53, speed: 17, bounces: 6, flipper: true },
  { name: 'Komet', delay: 1.38, range: 42, speed: 18, gravity: 12, blast: 3.75, comet: true },
  { name: 'Kugelfisch', delay: 0.77, range: 29, speed: 15, puffer: true },
  { name: 'Popcorn', delay: 0.96, range: 17, speed: 21, popcorn: true },
  { name: 'Hüpffrosch', delay: 0.47, range: 35, speed: 17, gravity: 32, frog: true },
  { name: 'Eistüte', delay: 0.68, range: 28, speed: 24, scoops: true },
  { name: 'Pömpel', delay: 1.04, range: 38, speed: 18, blast: 3.2, plunger: true },
]
export const ammoTypes = [
  { id: 'nitro', name: 'Nitro', color: '#ffe453', rounds: 6 },
  { id: 'rubber', name: 'Gummi', color: '#ff80ce', rounds: 5 },
  { id: 'twins', name: 'Zwilling', color: '#8ceaff', rounds: 4 },
  { id: 'blast', name: 'Knall', color: '#ff854d', rounds: 3 },
]
export const stages = [4, 9, 14, 2, 10, 13, 12, 7, 3, 1, 8, 11, 6, 0, 5]

// Draw three distinct weapons per difficulty tier once for the whole lobby.
// The opener, penultimate pistol and mandatory melee finish are fixed.
export function shuffledStages(random = Math.random) {
  const order = [4]
  for (const pool of [
    [9, 14, 2, 19],
    [10, 13, 12, 16, 15],
    [7, 3, 1, 18],
    [8, 11, 6, 17],
  ]) {
    for (let i = 0; i < 3; i++) order.push(pool.splice(Math.floor(random() * pool.length), 1)[0])
  }
  return [...order, 0, 5]
}

// Keep existing scores, equipped weapons, pending shots and the original finish line.
export function updateStages(s) {
  if (s.gunGame && s.goal === 9 && !s.stages) s.stages = [4, 9, 14, 10, 12, 13, 11, 0, 5]
}

export function enableGunGame(s) {
  s.gunGame = true
  s.stages = s.shuffle ? shuffledStages() : stages
  s.goal = s.stages.length
  for (const p of s.players) {
    p.weapon = s.stages[Math.min(s.goal - 1, p.score)]
    p.cool = 0
  }
  s.traces = []
  s.shots = []
}

// Original voxel view models with a common rear grip and interchangeable barrels.
export function blaster(T, make, id, color, shadow) {
  const model = new T.Group()
  const ink = '#16142c',
    body = '#403964',
    trim = '#908ab7',
    white = '#e1ecff',
    gold = '#ffd45c'
  function block(x, y, z, w, h, d, c, lit = false) {
    return make(model, x, y, z, w, h, d, c, lit)
  }
  block(0, -0.074, 0.042, 0.118, 0.135, 0.147, ink)
  block(0, -0.105, 0.09, 0.16, 0.118, 0.175, shadow)
  block(0, -0.158, 0.143, 0.18, 0.062, 0.133, color)
  block(0, -0.207, 0.21, 0.157, 0.068, 0.25, body)
  if (id === 6) {
    block(0, 0.01, 0, 0.085, 0.18, 0.088, body)
    block(0, 0.036, -0.02, 0.1, 0.047, 0.12, trim)
    for (const dir of [-1, 1]) {
      block(0, dir * 0.149, 0, 0.052, 0.21, 0.067, shadow)
      block(0, dir * 0.15, 0.038, 0.029, 0.212, 0.011, color, true)
      block(0, dir * 0.289, 0.051, 0.041, 0.161, 0.048, body).rotation.x = 0.76 * dir
      block(0, dir * 0.345, 0.118, 0.049, 0.048, 0.062, color, true)
      const string = block(0, 0.17 * dir, 0.148, 0.005, 0.35, 0.006, white, true)
      string.name = dir > 0 ? 'top' : 'base'
    }
    const arrow = block(-0.049, 0.066, -0.03, 0.024, 0.024, 0.68, gold, true)
    arrow.name = 'shaft'
    const tip = block(-0.049, 0.066, -0.378, 0.043, 0.043, 0.106, color, true)
    tip.name = 'tip'
    return model
  }
  if (id === 5) {
    block(0, 0.01, 0, 0.062, 0.27, 0.055, ink)
    block(0, 0.027, 0, 0.24, 0.036, 0.094, trim)
    block(0, 0.055, 0, 0.128, 0.045, 0.086, gold, true)
    block(0, 0.346, 0, 0.084, 0.56, 0.05, color, true)
    block(0.014, 0.36, 0.027, 0.025, 0.59, 0.012, '#ffffff', true)
    block(0.015, 0.655, 0, 0.054, 0.074, 0.05, color, true)
    block(0.029, 0.703, 0, 0.026, 0.046, 0.048, white, true)
    block(-0.034, 0.328, 0, 0.03, 0.515, 0.053, shadow)
    return model
  }
  block(0, 0, 0.03, 0.165, 0.14, 0.245, ink)
  block(0, 0.01, 0.147, 0.145, 0.098, 0.03, body)
  block(0, 0.018, 0.166, 0.086, 0.04, 0.01, ink)
  block(0, 0.019, 0.174, 0.059, 0.013, 0.012, color, true)
  for (const k of [-1, 1]) {
    block(k * 0.074, 0.047, 0.03, 0.033, 0.07, 0.224, trim)
    block(k * 0.053, 0.081, 0.09, 0.024, 0.044, 0.045, ink)
    block(k * 0.053, 0.09, 0.116, 0.016, 0.009, 0.01, color, true)
  }
  if (id === 7) {
    block(0, 0.015, -0.158, 0.23, 0.077, 0.32, shadow)
    for (const side of [-1, 1]) {
      block(side * 0.133, 0.043, -0.181, 0.036, 0.105, 0.342, trim)
      block(side * 0.133, 0.101, -0.162, 0.018, 0.012, 0.271, color, true)
    }
    block(0, 0.076, -0.12, 0.211, 0.024, 0.19, color, true)
    block(0, 0.08, -0.12, 0.142, 0.03, 0.13, ink)
    block(0, 0.1, -0.12, 0.046, 0.017, 0.041, white, true)
  } else if (id === 8) {
    block(0, 0.01, -0.183, 0.214, 0.19, 0.32, body)
    for (let i = 0; i < 5; i++)
      block(0, 0.01, -0.055 - i * 0.068, 0.24, 0.21, 0.04, i % 2 ? gold : shadow)
    for (let i = -1; i <= 1; i++) block(i * 0.067, 0.011, 0.04, 0.055, 0.18, 0.075, color)
    block(0, 0.115, -0.102, 0.044, 0.027, 0.161, ink)
  } else if (id === 0) {
    block(0, 0.03, -0.12, 0.144, 0.118, 0.31, trim)
    block(0, 0.012, -0.249, 0.14, 0.14, 0.103, ink)
    block(0, 0.016, -0.3, 0.114, 0.117, 0.077, color)
    block(0, 0.084, -0.15, 0.036, 0.038, 0.06, body)
    block(0, 0.048, -0.015, 0.169, 0.058, 0.197, color)
    for (let i = 0; i < 3; i++) block(0, 0.049, -0.051 + i * 0.035, 0.176, 0.041, 0.013, body)
  } else if (id === 1) {
    block(0, 0, -0.065, 0.27, 0.12, 0.23, body)
    block(0, 0.059, -0.06, 0.22, 0.077, 0.25, color)
    block(0, 0.09, -0.05, 0.076, 0.031, 0.2, ink)
    for (const k of [-1, 1]) {
      block(k * 0.077, 0, -0.27, 0.14, 0.14, 0.35, trim)
      for (let j = 0; j < 4; j++)
        block(k * 0.077, 0, -0.15 - j * 0.076, 0.152, 0.153, 0.045, j === 3 ? gold : ink)
      block(k * 0.101, -0.016, 0.046, 0.054, 0.099, 0.085, '#f65a5b')
    }
    block(0, -0.08, -0.28, 0.335, 0.04, 0.138, shadow)
  } else if (id === 2) {
    block(0, 0.016, -0.103, 0.196, 0.137, 0.275, body)
    block(0, 0.06, -0.071, 0.198, 0.066, 0.188, color)
    block(0, 0.005, -0.282, 0.105, 0.127, 0.225, ink)
    for (let i = 0; i < 4; i++)
      block(0, 0.013, -0.225 - i * 0.045, 0.128, 0.145, 0.019, i % 2 ? shadow : trim)
    block(-0.12, -0.056, -0.004, 0.088, 0.178, 0.128, ink)
    for (let i = 0; i < 4; i++) block(-0.153, 0.016 - i * 0.036, -0.006, 0.032, 0.018, 0.084, gold)
    block(0, 0.096, -0.04, 0.037, 0.021, 0.17, white)
  } else if (id === 3) {
    block(0, 0.022, -0.159, 0.132, 0.13, 0.405, trim)
    for (const k of [-1, 1]) {
      block(k * 0.051, 0.023, -0.418, 0.062, 0.09, 0.443, ink)
      block(k * 0.051, 0.068, -0.404, 0.031, 0.02, 0.413, color, true)
      block(k * 0.075, 0.048, -0.112, 0.022, 0.032, 0.312, color)
    }
    block(0, 0.113, -0.042, 0.081, 0.09, 0.176, ink)
    block(0, 0.136, -0.034, 0.112, 0.096, 0.2, body)
    block(0, 0.136, 0.069, 0.083, 0.066, 0.025, ink)
    block(0, 0.136, 0.086, 0.063, 0.046, 0.015, color, true)
  } else {
    block(0, 0.016, -0.142, 0.251, 0.225, 0.38, ink)
    block(0, 0.02, -0.159, 0.19, 0.28, 0.39, body)
    for (let i = 0; i < 4; i++) {
      const c = i % 2 ? color : trim
      block(0, 0.024, -0.1 - i * 0.085, 0.293, 0.193, 0.054, c)
      block(0, 0.024, -0.1 - i * 0.085, 0.191, 0.29, 0.054, c)
    }
    block(0, 0.02, -0.39, 0.31, 0.3, 0.103, ink)
    block(0, 0.02, -0.4, 0.344, 0.197, 0.09, shadow)
    block(0, 0.14, -0.143, 0.064, 0.075, 0.29, ink)
    block(0, 0.148, 0.006, 0.034, 0.022, 0.01, gold, true)
    block(-0.142, 0.01, 0.001, 0.038, 0.072, 0.126, '#ff8159')
  }
  return model
}
