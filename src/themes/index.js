import { layouts, plans } from '../layouts/index.js'
import { word } from '../language.js'
import west from './west.js'
import toys from './toys.js'
import fort from './fort.js'
import rainbow from './rainbow.js'
import cow from './cow.js'
import fantasy from './fantasy.js'
import ring from './ring.js'
import galaxy from './galaxy.js'
import heroes from './heroes.js'
import samurai from './samurai.js'
import space from './space.js'
import bath from './bath.js'
import bakery from './bakery.js'
import arcade from './arcade.js'
import reef from './reef.js'
import { walls, platforms, halfSize } from '../world.js'

export const themes = {
  west,
  toys,
  fort,
  rainbow,
  cow,
  fantasy,
  ring,
  galaxy,
  heroes,
  samurai,
  space,
  bath,
  bakery,
  arcade,
  reef,
}
export const maps = [
  { name: 'Neon City', key: '' },
  { name: 'Cyberdocks', key: '' },
  ...Object.keys(plans).map((key) => ({ name: themes[key].name, key })),
]

export function district(T, scene, key, arena) {
  const theme = themes[key]
  const { sky, fog, ground, wall, trim, accent } = theme
  scene.background = new T.Color(sky)
  scene.fog = new T.FogExp2(fog, 0.022)
  let seed = 873 + 79 * (arena || 0)
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  const blocks = []
  const box = (...values) => blocks.push(values)
  function sign(x, y, z, rotY, w, h, text, color) {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const c = canvas.getContext('2d')
    c.fillStyle = '#18142c'
    c.fillRect(0, 0, 256, 64)
    c.fillStyle = color
    c.strokeStyle = color
    c.lineWidth = 4
    c.strokeRect(4, 4, 248, 56)
    c.font = 'bold 31px "Press Start 2P",monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(word(text), 128, 35, 226)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.magFilter = T.NearestFilter
    const obj = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }))
    obj.position.set(x, y, z)
    obj.rotation.y = rotY
    scene.add(obj)
  }
  theme.build({ box, sign, walls: walls.slice(4), rand })
  layouts[arena]?.detail({ box, sign, rand })
  const size = halfSize * 2
  box(0, -0.125, 0, size, 0.25, size, ground)
  const shade = (col, l) => '#' + new T.Color(col).multiplyScalar(l).getHexString()
  const day = ['toys', 'fort', 'cow', 'heroes', 'samurai', 'west', 'galaxy', 'bath', 'bakery'].includes(
    key,
  )
  for (let i = 0; i < 650; i++) {
    const length = 0.08 + rand() * 0.45
    box(
      (rand() - 0.5) * size,
      0.004,
      (rand() - 0.5) * size,
      length,
      0.008,
      0.075 + rand() * 0.095,
      shade(ground, rand() < 0.48 ? 0.69 : 1.26),
      Math.floor(rand() * 3) * 0.65,
    )
  }
  for (const [x, z, w, d] of walls.slice(0, 4)) {
    box(x, 1.05, z, w, 2.1, d, wall)
    box(x, 2.06, z, w + 0.14, 0.12, d + 0.14, trim)
    for (let i = -24; i <= 24; i += 4) box(x || i, 1.24, z || i, 1.18, 2.48, 1.18, trim)
  }
  if (key !== 'toys') {
    for (let i = 0; i < 66; i++) {
      const a = (i / 66) * Math.PI * 2,
        r = (31 + rand() * 12) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r,
        h = 5 + rand() * 14
      if (day) {
        for (let l = 0; l < 3; l++)
          box(
            x,
            (h * (l + 0.5)) / 3,
            z,
            7 - l * 1.65,
            h / 3,
            6 - l * 1.35,
            shade(wall, 0.5 + rand() * 0.55),
          )
      } else {
        box(x, h / 2, z, 4.7, h, 4.7, shade(wall, 0.6))
        box(x, h, z, 4.76, 0.18, 4.76, accent)
      }
    }
    for (let i = 0; i < 85; i++) {
      const x = (rand() - 0.5) * 98,
        z = (rand() - 0.5) * 98,
        y = 20 + rand() * 19
      const d = day ? 2 + rand() * 4 : 0.15 + rand() * 0.35
      box(x, y, z, d, day ? 0.6 : d, d * 0.78, day ? shade(fog, 1.25) : '#fffadc')
    }
  }
  for (const [x, z, w, d, top, base = 0, type] of platforms) {
    const step = type === 'step'
    const solid = type === 'cover' || type === 'plinth'
    const long = w >= d
    box(x, (top + base) / 2, z, w, top - base, d, type === 'bank' || solid ? wall : trim)
    box(x, top + 0.011, z, w, 0.022, d, shade(wall, step ? 1.26 : 1.05))
    if (type === 'bank' || type === 'cover') continue
    for (const dir of [-1, 1]) {
      const dx = long ? 0 : dir * (w / 2 - 0.075),
        dz = long ? dir * (d / 2 - 0.075) : 0
      box(x + dx, top + 0.027, z + dz, long ? w : 0.13, 0.035, long ? 0.13 : d, accent)
    }
    if (!step) {
      for (let j = 0.24; j < Math.max(w, d); j += 0.73) {
        box(
          long ? x + j - w / 2 : x,
          top + 0.028,
          long ? z : z + j - d / 2,
          long ? 0.038 : w - 0.2,
          0.014,
          long ? d - 0.2 : 0.038,
          trim,
        )
      }
      if (base) box(x, base - 0.024, z, long ? w * 0.94 : 0.15, 0.055, long ? 0.15 : d * 0.94, accent)
    }
  }
  const geo = new T.BoxGeometry(),
    colors = []
  for (const v of [0.73, 0.54, 1, 0.43, 0.91, 0.7]) for (let n = 0; n < 4; n++) colors.push(v, v, v)
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true }), blocks.length)
  const transform = new T.Object3D(),
    tint = new T.Color()
  blocks.forEach(([x, y, z, w, h, d, c, ry = 0, rz = 0, rx = 0], i) => {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.set(rx, ry, rz, 'YZX')
    transform.updateMatrix()
    mesh.setMatrixAt(i, transform.matrix)
    mesh.setColorAt(i, tint.set(c))
  })
  scene.add(mesh)
}
