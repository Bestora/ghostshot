import { walls, platforms } from './world.js'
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
  c.fillStyle = '#24203e'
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
  const names = [
    'ORBIT',
    'PIXEL',
    'NOVA',
    'ECHO',
    'HOTEL',
    'RAMEN',
    'BYTE',
    'ARCADE',
    'METRO',
    'LUNA',
    'CLUB',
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
    ctx.fillText(word, 80, 31, 144)
    ctx.fillRect(2, 2, 156, 2)
    ctx.fillRect(2, 36, 156, 2)
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture(canv) }))
    panel.position.set(x, y, z)
    panel.rotation.y = rot
    scene.add(panel)
  }
  let seed = 138
  function rand() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647
  }
  walls.forEach(([x, z, w, d, h], i) => {
    const hue = tint[(i + 1) % 5],
      rim = i < 4,
      high = h >= 3
    const facade = ['#373057', '#2a2a4d', '#39325f', '#453355', '#283054'][i % 5]
    add(x, h / 2, z, w, h, d, high ? facade : '#514276')
    for (const y of [0.12, h - 0.18]) add(x, y, z, w + 0.055, 0.1, d + 0.055, hue)
    if (!rim) {
      const a = (x + 20 - w / 2) * 25.6,
        b = (z + 20 - d / 2) * 25.6
      c.shadowBlur = 42
      c.shadowColor = hue
      c.fillStyle = '#120f2c'
      c.fillRect(a, b, w * 25.6, d * 25.6)
      c.shadowBlur = 0
      c.strokeStyle = hue
      c.lineWidth = 2
      c.strokeRect(a - 5, b - 5, w * 25.6 + 10, d * 25.6 + 10)
      add(x, 0.24, z, w + 0.12, 0.14, d + 0.12, '#150f2d')
    }
    if (!high) {
      for (const q of [-1, 1])
        for (const k of [-1, 1])
          add(x + q * (w / 2 - 0.1), h / 2, z + k * (d / 2 - 0.1), 0.26, h + 0.05, 0.26, '#211934')
      for (let j = 0; j < 4; j++) add(x, 1.1 + j * 0.14, z, w + 0.025, 0.07, d + 0.025, '#241736')
      return
    }
    add(x, 2.7, z, w + 0.21, 0.22, d + 0.21, '#14122c')
    add(x, 2.64, z, w + 0.23, 0.05, d + 0.23, hue)
    for (const axis of [0, 1]) {
      const len = axis ? d : w
      if (len < 2) continue
      for (const side of [-1, 1]) {
        const face = (u, y, v, a, b, e, col) => {
          if (axis) add(x + side * (w / 2 + v), y, z + u, e, b, a, col)
          else add(x + u, y, z + side * (d / 2 + v), a, b, e, col)
        }
        for (let u = -len / 2 + 0.5; u < len / 2; u += 0.93) {
          for (let y = 3.36; y < h - 0.37; y += 0.86) {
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
        for (let u = -len / 2 + 0.08; u < len / 2; u += 3.8) {
          face(u, 1.35, 0.04, 0.19, 2.7, 0.18, '#181231')
          face(u, 1.63, 0.133, 0.085, 1.32, 0.022, hue)
        }
        const word = rim ? ['WEST', 'EAST', 'NORD', 'SÜD'][i] : names[(i - 4) % names.length]
        if (len >= 2.7) {
          const rotation = axis ? (side * Math.PI) / 2 : side > 0 ? 0 : Math.PI
          const width = Math.min(len - 0.5, 4.2)
          sign(
            x + (axis ? side * (w / 2 + 0.17) : 0),
            2.09,
            z + (axis ? 0 : side * (d / 2 + 0.17)),
            rotation,
            width,
            width / 4,
            word,
            hue,
          )
          for (let j = 0; j < 6; j++)
            face(0, 0.48 + j * 0.18, 0.02, Math.min(2, len - 0.8), 0.12, 0.06, '#201936')
        }
      }
    }
    if (!rim) {
      add(x, h + 0.22, z, w * 0.64, 0.6, d * 0.63, '#181328')
      add(x, h + 1.6, z, 0.065, 2.8, 0.065, '#1b112a')
      add(x, h + 3, z, 0.15, 0.22, 0.15, '#ff496a')
    }
  })
  for (const [x, z, w, d, h, bottom, type] of platforms) {
    const height = h - bottom
    add(x, bottom + height / 2, z, w, height, d, type === 'step' ? '#48456b' : '#392f58')
    if (type === 'step') {
      add(x, h + 0.007, z, w * 0.94, 0.012, d * 0.15, docks ? '#ffc355' : '#9cdcff')
      for (const side of [-1, 1]) add(x + side * (w / 2 - 0.06), h, z, 0.09, 0.04, d, '#ff73af')
    } else {
      add(x, h - 0.16, z, w + 0.03, 0.09, d + 0.03, docks ? '#ff8b42' : '#62fff3')
      for (const side of [-1, 1]) add(x, h + 0.006, z + side * (d / 2 - 0.12), w, 0.01, 0.095, '#fdac54')
      for (let j = -w / 2 + 0.24; j < w / 2; j += 0.55)
        add(x + j, h + 0.01, z, 0.034, 0.014, d, '#8e78aa')
    }
  }
  // Distant towers beyond the playable streets.
  for (let i = 0; i < 62; i++) {
    const angle = (i * 2 * Math.PI) / 62,
      r = 28 + rand() * 12
    const x = r * Math.cos(angle),
      z = r * Math.sin(angle),
      h = 7 + rand() * 19
    add(x, h / 2, z, 3.8, h, 3.8, '#251a48')
    for (let j = 6; j < h; j += 1.24)
      add(x, j, z, 3.85, 0.13, 3.85, rand() > 0.7 ? tint[i % 5] : '#533778')
    add(x, h + 0.4, z, 0.15, 1, 0.15, '#fa6385')
  }
  const ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ map: texture(road) }))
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
