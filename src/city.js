import { word as translateSign } from './language.js'
import { rooftops, storefront, paintLanes } from './landmarks.js'
import { walls, platforms, tunnels, halfSize } from './world.js'
import { skyline } from './sky.js'

export function city(T, scene, docks) {
  const blocks = []
  const cube = new T.BoxGeometry()
  const color = []
  for (let f = 0; f < 6; f++)
    for (let v = 0; v < 4; v++) {
      const k = [0.68, 0.78, 1, 0.6, 1, 0.85][f]
      color.push(k, k, k)
    }
  cube.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  const add = (...args) => blocks.push(args)
  const texture = (canvas) => {
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.magFilter = T.NearestFilter
    return tex
  }
  const sky = document.createElement('canvas')
  skyline(sky, 5, 1, true)
  const dome = new T.Mesh(
    new T.SphereGeometry(64, 48, 32),
    new T.MeshBasicMaterial({ map: texture(sky), side: T.BackSide, fog: false }),
  )
  scene.add(dome)
  dome.position.y = -16
  const road = document.createElement('canvas')
  road.width = road.height = 1024
  const c = road.getContext('2d')
  const size = 2 * halfSize
  const px = road.width / size
  c.fillStyle = docks ? '#202641' : '#24203e'
  c.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 1024; i += 64) {
    c.fillStyle = '#18162e'
    c.fillRect(i, 0, 2, 1024)
    c.fillRect(0, i, 1024, 2)
    c.fillStyle = '#3b3151'
    c.fillRect(i + 2, 0, 1, 1024)
    c.fillRect(0, i + 2, 1024, 1)
  }
  for (let i = 0; i < 32; i++) {
    c.fillStyle = '#ba8a6e'
    for (const x of [58, 966]) {
      c.fillRect(x, i * 32, 2, 16)
      c.fillRect(i * 32, x, 16, 2)
    }
    c.fillStyle = '#9389a5'
    c.fillRect(488, i * 32, 3, 14)
  }
  paintLanes(c, px, halfSize, docks)
  const names = [
    'TORII',
    'SUSHI',
    'SAKURA',
    'NEKO',
    'BENTO',
    'FUJI',
    'MOCHI',
    'ARCADE',
    'RAMEN',
    'MATCHA',
    'KATANA',
    'CORE',
  ]
  const tint = docks
    ? ['#ff9654', '#2fe4ff', '#ffee77', '#2ceac7', '#ff546b']
    : ['#44eafa', '#ff4ba2', '#ffb04e', '#6cf0bc', '#9d84ff']
  function sign(x, y, z, rot, w, h, word, hue) {
    const canv = document.createElement('canvas')
    canv.width = 160
    canv.height = 40
    const ctx = canv.getContext('2d')
    ctx.fillStyle = '#100c24'
    ctx.fillRect(0, 0, 160, 40)
    ctx.fillStyle = hue
    ctx.textAlign = 'center'
    ctx.font = 'bold 22px "Press Start 2P",monospace'
    ctx.fillText(translateSign(word), 80, 31, 144)
    ctx.fillRect(2, 2, 156, 2)
    ctx.fillRect(2, 36, 156, 2)
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture(canv) }))
    panel.position.set(x, y, z)
    panel.rotation.y = rot
    scene.add(panel)
  }
  // Fixed landmarks use the same instanced voxels as the level. Their upper
  // silhouettes help players orient themselves even from behind cover.
  function landmark(type, x, z, h) {
    if (type === 'gantry') {
      const beam = (u, y, w, height, d, color) => add(x - Math.sign(x) * u, h + y, z, w, height, d, color)
      const steel = '#331d36',
        amber = '#ffae36'
      beam(4, 1, 15, 1.8, 1.55, steel)
      for (const y of [0.2, 1.8]) beam(4, y, 15.4, 0.24, 1.72, amber)
      for (let i = 0; i < 10; i++) {
        beam(i * 1.5 - 2.8, 1, 0.22, 1.5, 1.64, amber)
        beam(i * 1.5 - 2, 0.1, 0.52, 0.13, 1.8, '#fff0a1')
      }
      beam(-2.2, 0.3, 2.4, 3.1, 2.3, '#73506a')
      beam(1.7, -0.5, 1.35, 1.45, 2.4, amber)
      beam(1.7, -0.38, 1.4, 0.73, 2.43, '#64efff')
      for (const u of [8.6, 10.4]) beam(u, -1.7, 0.1, 3.6, 0.1, steel)
      beam(9.5, -4.2, 3.8, 1.8, 1.9, '#cc4352')
      for (const y of [-3.35, -5.05]) beam(9.5, y, 3.9, 0.13, 2.02, amber)
    } else if (type === 'relay') {
      // Giant pixel ghost facing the central streets.
      const icon = [
        '001111100',
        '011111110',
        '111111111',
        '110010011',
        '110010011',
        '111111111',
        '111111111',
        '101101101',
      ]
      add(x + 2.08, h - 5, z, 0.12, 5.2, 5.8, '#181239')
      icon.forEach((row, i) => {
        for (let j = 0; j < row.length; j++)
          if (row[j] === '1')
            add(
              x + 2.2,
              h - 3 - i * 0.57,
              z + (j - 4) * 0.57,
              0.15,
              0.573,
              0.573,
              i < 5 ? '#71fff7' : '#37bcff',
            )
      })
      for (const side of [-1, 1]) add(x + 2.14, h / 2, z + side * 2.85, 0.12, h, 0.15, '#58edff')
      add(x, h + 2, z, 0.3, 4, 0.3, '#271d38')
      for (const y of [0.6, 1.5, 2.4]) add(x, h + y, z, 2 - y * 0.52, 0.12, 2 - y * 0.52, '#58edff')
      add(x, h + 4.1, z, 0.35, 0.35, 0.35, '#ff577a')
    } else if (type === 'hotel') {
      for (let i = 0; i < 5; i++) {
        add(x, h + i * 0.58, z, 5.2 - i * 0.7, 0.63, 6 - i * 0.8, i % 2 ? '#422145' : '#ff699f')
      }
      add(x, h + 4.4, z, 0.18, 4, 0.18, '#ffb37a')
      add(x, h + 6.6, z, 0.62, 0.62, 0.62, '#fff37c')
      sign(x, h - 2, z - 2.7, Math.PI, 4, 1, 'HOTEL', '#ff72c3')
    }
  }

  // Local coordinates run along each passage, independent of its world axis.
  function aligned(x, z, alongX) {
    return (u, y, v, w, h, d, color) =>
      alongX ? add(x + u, y, z + v, w, h, d, color) : add(x + v, y, z + u, d, h, w, color)
  }
  function passage({ name, x, z, length, width, alongX, hue, clearance }) {
    const box = aligned(x, z, alongX)
    const end = length / 2,
      edge = width / 2
    for (const side of [-1, 1]) {
      box(0, 0.2, side * (edge - 0.032), length, 0.12, 0.07, hue)
      box(0, clearance - 0.035, side * 0.8, length, 0.07, 0.13, hue)
      // Backlit lintel, exit ribs and arrow chevrons visible at street height.
      box(side * end, clearance, 0, 0.19, 0.19, width + 0.22, hue)
      for (const dir of [-1, 1]) {
        box(side * end, clearance / 2, dir * edge, 0.19, clearance, 0.19, hue)
        for (let j = 0; j < 3; j++)
          box(side * (end + 0.52 + j * 0.48), 0.015, dir, 0.18, 0.025, 0.84, hue)
      }
      const offset = side * (edge + 1.12)
      sign(
        x + (alongX ? 0 : offset),
        1.8,
        z + (alongX ? offset : 0),
        alongX ? (side > 0 ? 0 : Math.PI) : (side * Math.PI) / 2,
        3.5,
        0.88,
        name,
        hue,
      )
    }
    for (let i = -end + 1; i < end; i += 2) {
      box(i, clearance - 0.07, 0, 0.16, 0.14, width, '#16132e')
      for (const side of [-1, 1]) {
        box(i, clearance / 2, side * (edge - 0.04), 0.18, clearance, 0.09, '#171631')
        box(i, 1.65, side * (edge - 0.095), 0.12, 1.1, 0.028, hue)
      }
    }
    c.save()
    c.translate((x + halfSize) * px, (z + halfSize) * px)
    if (alongX) c.rotate(Math.PI / 2)
    c.scale(px, px)
    c.fillStyle = '#100f25'
    c.fillRect(-edge, -end, width, length)
    c.font = '0.45px "Press Start 2P",monospace'
    c.textAlign = 'center'
    c.fillStyle = hue
    c.shadowBlur = 12
    c.shadowColor = hue
    for (let i = 0; i < 2; i++) {
      c.fillRect(edge - 0.35, -end, 0.08, length)
      c.fillText(name, 0, end + 0.84, width - 1.6)
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        const depth = end - 0.3 - j * 0.6
        c.moveTo(-0.56, depth)
        c.lineTo(0, depth - 0.28)
        c.lineTo(0.56, depth)
        c.lineTo(0.56, depth + 0.18)
        c.lineTo(0, depth - 0.1)
        c.lineTo(-0.56, depth + 0.18)
        c.fill()
      }
      c.rotate(Math.PI)
    }
    c.restore()
  }
  let seed = 138
  function rand() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647
  }
  walls.forEach(([x, z, w, d, h, , type], i) => {
    const hue = tint[(i + 1) % 5],
      rim = i < 4,
      high = h >= 3
    const facade = ['#373057', '#2a2a4d', '#39325f', '#453355', '#283054'][i % 5]
    add(x, h / 2, z, w, h, d, high ? facade : '#514276')
    for (const y of [0.12, h - 0.18]) add(x, y, z, w + 0.055, 0.1, d + 0.055, hue)
    if (!rim) {
      const a = (x + halfSize - w / 2) * px,
        b = (z + halfSize - d / 2) * px
      c.shadowBlur = 42
      c.shadowColor = hue
      c.fillStyle = '#120f2c'
      c.fillRect(a, b, w * px, d * px)
      c.shadowBlur = 0
      c.strokeStyle = hue
      c.lineWidth = 2
      c.strokeRect(a - 5, b - 5, w * px + 10, d * px + 10)
      add(x, 0.24, z, w + 0.12, 0.14, d + 0.12, '#150f2d')
    }
    if (docks && !rim && !type && h <= 6.3) {
      // Ribbed shipping containers form distinct stacks in place of city facades.
      const levels = Math.max(1, Math.round(h / 2.1))
      const face = aligned(x, z, w >= d)
      const len = Math.max(w, d),
        depth = Math.min(w, d)
      for (let level = 0; level < levels; level++) {
        const color = ['#b44962', '#168b92', '#d87941', '#4963a8'][(i + level) % 4]
        const height = h / levels
        face(0, (level + 0.5) * height, 0, len + 0.03, height - 0.16, depth + 0.03, color)
        for (let u = -len / 2 + 0.22; u < len / 2; u += 0.44)
          face(u, (level + 0.5) * height, 0, 0.08, height - 0.35, depth + 0.07, '#27203f')
        for (const v of [-1, 1])
          face(0, (level + 0.5) * height, v * depth * 0.31, len + 0.07, height - 0.17, 0.08, '#242440')
        face(0, height * (level + 1) - 0.07, 0, len + 0.08, 0.07, depth + 0.08, hue)
      }
      // A sealed container lock with emissive hazard bars on both sides.
      for (const side of [-1, 1]) {
        const v = (side * depth) / 2
        face(0, 1.1, v, 1.16, 1.16, 0.19, '#13223c')
        face(0, 1.1, v + side * 0.1, 0.9, 0.09, 0.04, hue)
        for (const k of [-1, 1]) face(k * 0.28, 1.1, v + side * 0.1, 0.11, 0.86, 0.06, hue)
        for (let j = 0; j < 3; j++)
          face(-0.43 + j * 0.34, 0.32, v + side * 0.08, 0.21, 0.13, 0.042, '#ffcc42')
      }
      return
    }
    if (!high) {
      for (const q of [-1, 1])
        for (const k of [-1, 1])
          add(x + q * (w / 2 - 0.1), h / 2, z + k * (d / 2 - 0.1), 0.26, h + 0.05, 0.26, '#211934')
      const face = aligned(x, z, w >= d)
      const depth = Math.min(w, d)
      // Drink machines with glowing bottle displays at the street corners.
      for (const dir of [-1, 1]) {
        const v = dir * depth * 0.5
        face(0, 1.02, v, 1.57, 1.77, 0.16, '#251637')
        face(0, 1.32, v + dir * 0.09, 1.34, 0.83, 0.08, '#315080')
        for (let j = 0; j < 5; j++) {
          face(-0.5 + j * 0.25, 1.48, v + dir * 0.15, 0.15, 0.3, 0.07, tint[(i + j) % 5])
          face(-0.5 + j * 0.25, 1.1, v + dir * 0.15, 0.15, 0.24, 0.07, tint[(i + j + 2) % 5])
        }
        face(0.47, 0.77, v + dir * 0.1, 0.27, 0.12, 0.08, hue)
        face(-0.1, 0.42, v + dir * 0.09, 0.94, 0.18, 0.07, '#110e2a')
        face(-0.1, 0.5, v + dir * 0.13, 0.94, 0.04, 0.05, '#b389ee')
      }
      return
    }
    add(x, 2.7, z, w + 0.21, 0.22, d + 0.21, '#14122c')
    add(x, 2.64, z, w + 0.23, 0.05, d + 0.23, hue)
    for (const axis of [0, 1]) {
      const len = axis ? d : w
      if (len < 2) continue
      for (const side of [-1, 1]) {
        if (rim && side * (axis ? x : z) >= 0) continue
        const face = (u, y, v, a, b, e, col) => {
          if (axis) add(x + side * (w / 2 + v), y, z + u, e, b, a, col)
          else add(x + u, y, z + side * (d / 2 + v), a, b, e, col)
        }
        const detailed = !rim && len >= 3 && side * (axis ? x : z) < 0
        const shrine = detailed && !docks && [4, 7, 9].includes(i)
        if (detailed) storefront(face, len, h, shrine ? 0 : 1 + (i % 2), hue, docks)
        for (let u = -len / 2 + 0.5; u < len / 2; u += 0.93) {
          for (let y = shrine ? 5.3 : 3.36; y < h - 0.37; y += 0.86) {
            face(
              u,
              y,
              0.02,
              0.66,
              0.48,
              0.052,
              rand() > 0.67 ? (rand() > 0.24 ? hue : '#ffecb8') : '#17142f',
            )
          }
        }
        if (!detailed)
          for (let u = -len / 2 + 0.08; u < len / 2; u += 3.8) {
            face(u, 1.35, 0.04, 0.19, 2.7, 0.18, '#181231')
            face(u, 1.63, 0.133, 0.085, 1.32, 0.022, hue)
          }
        const word = rim
          ? ['WEST', 'OST', 'NORD', 'SÜD'][i]
          : type === 'gantry'
            ? 'KRAN'
            : type
              ? type.toUpperCase()
              : docks
                ? 'DOCK ' + i
                : names[(i - 4) % names.length]
        if (len >= 2.7) {
          const rotation = axis ? (side * Math.PI) / 2 : side > 0 ? 0 : Math.PI
          const width = Math.min(len - 0.5, detailed ? 3.1 : 4.2)
          const mount = detailed ? 0.27 : 0.17
          sign(
            x + (axis ? side * (w / 2 + mount) : 0),
            shrine ? 4.59 : detailed && docks ? 3.13 : 2.09,
            z + (axis ? 0 : side * (d / 2 + mount)),
            rotation,
            width,
            width / 4,
            word,
            hue,
          )
          if (!detailed)
            for (let j = 0; j < 6; j++)
              face(0, 0.48 + j * 0.18, 0.02, Math.min(2, len - 0.8), 0.12, 0.06, '#201936')
        }
      }
    }
    if (type) landmark(type, x, z, h)
    else if (!rim && h >= 7 && !(docks ? [7, 12] : [4, 7, 9]).includes(i)) {
      add(x, h + 0.22, z, w * 0.64, 0.6, d * 0.63, '#181328')
      add(x, h + 1.6, z, 0.065, 2.8, 0.065, '#1b112a')
      add(x, h + 3, z, 0.15, 0.22, 0.15, '#ff496a')
    }
  })
  for (const [x, z, w, d, h, bottom, type] of platforms) {
    const height = h - bottom
    const box = aligned(x, z, w >= d)
    const len = Math.max(w, d),
      span = Math.min(w, d)
    add(
      x,
      bottom + height / 2,
      z,
      w,
      height,
      d,
      type === 'step' ? '#48456b' : type === 'bank' ? '#262046' : '#392f58',
    )
    if (type === 'step') {
      box(0, h + 0.007, 0, len * 0.94, 0.012, span * 0.15, docks ? '#ffc355' : '#9cdcff')
      for (const side of [-1, 1])
        box(side * (len / 2 - 0.06), h, 0, 0.09, 0.04, span, docks ? '#6ffbea' : '#ff73af')
    } else if (type !== 'bank') {
      add(x, h - 0.16, z, w + 0.03, 0.09, d + 0.03, docks ? '#ff8b42' : '#62fff3')
      for (const side of [-1, 1]) {
        box(0, h + 0.006, side * (span / 2 - 0.12), len, 0.01, 0.095, '#fdac54')
        if (bottom) box(0, bottom - 0.015, side * (span / 2 - 0.15), len, 0.03, 0.1, '#bcc7ff')
      }
      for (let j = -len / 2 + 0.24; j < len / 2; j += 0.55)
        box(j, h + 0.01, 0, 0.034, 0.014, span, '#8e78aa')
    }
  }
  tunnels.forEach(passage)
  rooftops(add, docks)
  // Distant towers beyond the playable streets.
  for (let i = 0; i < 62; i++) {
    const angle = (i * 2 * Math.PI) / 62,
      r = (halfSize + 4 + rand() * 9) / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)))
    const x = r * Math.cos(angle),
      z = r * Math.sin(angle),
      h = 7 + rand() * 19
    add(x, h / 2, z, 3.8, h, 3.8, docks ? '#0c2942' : '#251a48')
    for (let j = 6; j < h; j += 1.24)
      add(x, j, z, 3.85, 0.13, 3.85, rand() > 0.7 ? tint[i % 5] : docks ? '#215571' : '#533778')
    add(x, h + 0.4, z, 0.15, 1, 0.15, '#fa6385')
  }
  const ground = new T.Mesh(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({ map: texture(road) }),
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const mesh = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ vertexColors: true }), blocks.length)
  const transform = new T.Matrix4()
  blocks.forEach(([x, y, z, w, h, d, col], i) => {
    mesh.setMatrixAt(i, transform.makeScale(w, h, d).setPosition(x, y, z))
    mesh.setColorAt(i, new T.Color(col))
  })
  mesh.instanceMatrix.needsUpdate = true
  scene.add(mesh)
}
