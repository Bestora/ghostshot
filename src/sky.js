// A hand-built night skyline. Its low-resolution grid adapts to the screen.
export function skyline(canvas, width = innerWidth, height = innerHeight, panorama = false) {
  const H = 320,
    W = Math.round((width / height) * H)
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  let seed = 1279
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const n = (max) => Math.floor(random() * max)
  function rect(x, y, w, h, fill) {
    c.fillStyle = fill
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  function gradient(y, h, stops) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    for (const [k, v] of stops) g.addColorStop(k, v)
    rect(0, y, W, h, g)
  }
  function glow(x, y, r, fill) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, fill)
    g.addColorStop(1, '#29104d00')
    rect(x - r, y - r, 2 * r, 2 * r, g)
  }
  gradient(0, 247, [
    [0, '#0c0931'],
    [0.25, '#28115f'],
    [0.48, '#60249c'],
    [0.7, '#cd459c'],
    [0.9, '#ff838f'],
    [1, '#ffab69'],
  ])
  glow(W * 0.05, 119, 150, '#4232ba60')
  glow(W * 0.9, 99, 145, '#ab378550')
  for (let i = 0; i < W * 0.78; i++) {
    const x = n(W),
      y = n(158)
    if (i % 24 === 0) {
      const size = i % 48 ? 1 : 2
      rect(x - size, y, size * 2 + 1, 1, '#f3a5ffae')
      rect(x, y - size, 1, size * 2 + 1, '#f3a5ffae')
      rect(x, y, 1, 1, 'white')
    } else rect(x, y, 1, 1, ['#ba71d45e', '#efd9ff99', '#fc9dff90', '#8074ffa8'][n(4)])
  }
  // Cratered moon
  const mx = Math.floor(W * 0.868),
    my = W < 246 ? 37 : 67
  function disk(x, y, r, col) {
    for (let i = -r + 1; i < r; i++) {
      const d = Math.round(Math.sqrt(r * r - i * i))
      rect(x - d, y + i, d * 2, 1, col)
    }
  }
  glow(mx, my, 48, '#ffacf5ab')
  disk(mx, my, 18, '#ffccf3')
  disk(mx - 1, my - 1, 17, '#ffe6f4')
  disk(mx + 6, my + 7, 5, '#ffcdf0')
  disk(mx + 1, my + 3, 2, '#ffcdf0')
  disk(mx - 10, my - 7, 3, '#ffcdf0')
  disk(mx - 6, my - 10, 2, '#ffcdf0')
  disk(mx + 8, my - 8, 2, '#ffcdf0')
  // Horizontal banks of clouds fading towards the horizon
  function cloud(x, y, w, h, dark, edge) {
    let top = y
    for (let j = 0; j < w; j += 2) {
      top += (y - h * Math.sin((j * Math.PI) / w) - top) * 0.18 + (random() - 0.5) * 3
      top = Math.min(y - 1, top)
      rect(x + j, top, 2, y - top, edge)
      rect(x + j, top - 1, 2, Math.max(1, y - top - 1), dark)
    }
    for (let i = 0; i < 8; i++) rect(x + n(w) - 8, y + n(6), n(w / 3) + 1, 1, dark)
  }
  for (let i = 0; i < W / 36; i++)
    cloud(n(W + 60) - 60, 99 + n(88), 55 + n(70), 7 + n(12), '#8538b589', '#ff86ca73')
  cloud(mx - 21, my + 12, 49, 3, '#5a298e', '#b04fb2')
  cloud(-20, 80, 89, 6, '#492586', '#7545ab')
  for (let i = 0; i < 4; i++) {
    const x = [0.17, 0.77, 0.038, 0.69][i] * W,
      y = [36, 19, 57, 33][i]
    for (let j = 0; j < 20; j++) {
      c.globalAlpha = 1 - j / 20
      rect(x + j, y - Math.floor(j * 0.5), 2, 1, '#d7adff')
    }
    c.globalAlpha = 1
  }
  // Distant city, rows of lit windows and antenna towers.
  const buildings = [
    ['#72287f', '#963581', '#ff8bad', '#e966bd'],
    ['#41216c', '#612879', '#e460c3', '#b85ce2'],
    ['#26144f', '#351860', '#9650d2', '#7147d5'],
    ['#100d32', '#1c1347', '#7641bf', '#346be2'],
  ]
  function tower(x, y, w, depth, antenna) {
    const [shade, side, light, blue] = buildings[depth]
    const edge = Math.max(2, Math.floor(w * 0.28))
    const offset = x < W / 2 ? w - edge : 0
    const base = 249
    rect(x, y, w, base - y, shade)
    rect(x + offset, y, edge, base - y, side)
    rect(x, y, w, 1, light)
    rect(x + 2, y - 2, w * 0.48, 2, shade)
    if (antenna) {
      const a = x + Math.floor(w * 0.36),
        h = 10 + n(18)
      rect(a - 1, y - 6, 3, 6, shade)
      rect(a, y - h, 1, h, shade)
      rect(a, y - h, 1, 2, '#ff7b99')
      glow(a, y - h, 7, '#ff438eaa')
      rect(a + 3, y - h * 0.45, 1, h * 0.45, shade)
      rect(a - 3, y - 8, 1, 8, shade)
    }
    const step = depth === 3 ? 5 : 3
    for (let j = y + 3; j < base; j += step) {
      const row = n(6)
      if (!row) continue
      for (let k = x + 1; k < x + w - 2; k += step) {
        if (n(4) === 0) continue
        const hue = row === 1 ? blue : n(15) === 0 ? '#ff7fad' : light
        c.globalAlpha = 0.22 + random() * 0.65
        rect(k, j, step - 1, step - 2, hue)
      }
    }
    c.globalAlpha = 1
    if (depth > 1 && n(3) === 0) rect(x + offset + 1, y + 1, 1, 11 + n(30), blue)
  }
  for (let d = 0; d < 3; d++) {
    for (let x = -13; x < W;) {
      const w = 6 + n(9) + d * 4
      const y = 166 + d * 15 - n(42) + Math.sin((Math.PI * x) / W) * 17
      tower(x, y, w, d, n(3) === 1)
      x += w - 1
    }
  }
  function mast(x, y, color) {
    rect(x - 12, y + 30, 25, 130, '#22134b')
    rect(x - 9, y + 20, 19, 10, '#35155c')
    rect(x - 7, y + 16, 15, 6, '#211243')
    rect(x - 4, y + 11, 9, 6, '#341757')
    rect(x - 2, y, 5, 14, '#140c35')
    rect(x, y - 18, 1, 20, '#211241')
    for (let i = 0; i < 3; i++) rect(x, y - 18 + i * 5, 1, 2, color)
    for (let i = 0; i < 5; i++) rect(x - 9, y + 22 + i * 5, 19, 1, color)
    glow(x, y - 18, 8, '#ff508caa')
  }
  mast(W * 0.083, 110, '#ff5fac')
  mast(W * 0.925, 124, '#55d3ff')
  for (let x = -10; x < W;) {
    const w = 13 + n(16)
    tower(x, 201 + n(26), w, 3, n(4) === 1)
    x += w - 1
  }
  if (panorama) return
  tower(-9, 113, 36, 3, true)
  tower(23, 163, 15, 3, true)
  tower(W - 34, 149, 24, 3, true)
  tower(W - 20, 100, 30, 3, true)
  tower(W - 16, 169, 25, 3, false)
  // Neon signs
  function sign(x, y, light, ink, icon) {
    rect(x - 2, y - 2, 20, 24, '#0d092c')
    rect(x - 1, y - 1, 18, 22, light)
    rect(x, y, 16, 20, ink)
    glow(x + 8, y + 10, 23, light + '88')
    if (icon) {
      for (const [j, l] of [5, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1].entries())
        rect(x + l, y + j + 3, 16 - 2 * l, 1, light)
      for (const k of [4, 10]) {
        rect(x + k, y + 8, 2, 4, ink)
        rect(x + k, y + 15, 2, 2, ink)
      }
    } else {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4; i++) rect(x + 3 + i * 2, y + 2 + j * 5 + (i % 2), 3, 2, light)
    }
  }
  sign(8, 132, '#ff61b8', '#64195f', true)
  sign(W - 27, 122, '#57d4ff', '#252074', false)
  for (let i = 0; i < 3; i++) {
    const len = 47 + i * 12
    for (let x = 0; x < len; x++) {
      rect(x, 99 + i * 6 + Math.sin((x / len) * 2.7) * 11 + x * 0.15, 1, 1, '#1b103a')
      rect(W - x - 1, 160 + i * 3 + Math.sin((x / len) * 2.9) * 14 + x * 0.26, 1, 1, '#170c38')
    }
  }
  // Rooftop with a raised rim and receding floor tiles
  gradient(190, 66, [
    [0, '#100d3000'],
    [0.66, '#170d3ac9'],
    [1, '#100923'],
  ])
  for (const x of [0, W - 95]) {
    rect(x, 228, 95, 2, '#0e0925')
    rect(x, 236, 95, 1, '#0e0925')
    for (let k = 0; k < 95; k += 23) rect(x + k, 227, 2, 17, '#0e0925')
  }
  rect(0, 242, W, 10, '#100927')
  rect(0, 242, W, 1, '#613492')
  for (let i = 0; i < W; i += 27) rect(i, 244, 20, 1, '#45236e')
  gradient(250, 70, [
    [0, '#291548'],
    [1, '#0b0921'],
  ])
  for (let i = 0; i < 70; i++) {
    const scale = 1 + i * 0.047
    for (let j = -Math.ceil(W / 72); j <= W / 72; j++) {
      const x = W / 2 + j * 36 * scale
      rect(x, 250 + i, Math.ceil(Math.abs(j) * 1.7), 1, '#0f0b2a')
    }
  }
  for (let y of [251, 255, 262, 273, 291, 318]) {
    rect(0, y, W, 1, '#080926')
    rect(0, y + 1, W, 1, '#45206966')
  }
  for (let i = 0; i < 150; i++) rect(n(W), 251 + n(69), n(9) + 2, 1, '#6f35981a')
  glow(W / 2, 255, 135, '#47176d44')
}
