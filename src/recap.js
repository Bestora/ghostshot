import { tr, word } from './language.js'
import * as T from 'three'
import { maps, themes } from './themes/index.js'
import { walls, platforms, halfSize } from './world.js'
import { palette } from './art.js'
import { finalShot } from './render.js'

const $ = (id) => document.getElementById(id)
const vec = ({ x, y, z }) => new T.Vector3(x, 0.46 + y * 0.62, z)
const duration = 10000
const stamp = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')

// A low relief of the actual collision map lets players see routes on both sides of bridges.
function relief(scene, arena) {
  const docks = arena === 1
  const theme = themes[maps[arena]?.key]
  const blocks = []
  const block = (...args) => blocks.push(args)
  const size = 2 * halfSize
  block(0, -0.55, 0, size, 0.98, size, '#231d48')
  const edge = theme?.accent ?? (docks ? '#40f4de' : '#a48fff')
  const road = new T.Color('#72a5be').lerp(new T.Color(edge), theme ? 0.48 : 0)
  const roof = new T.Color(docks ? '#487692' : '#7163a7')
  if (theme) roof.lerp(new T.Color(theme.trim), 0.28)
  for (const k of [-1, 1]) {
    block(0, -0.33, k * halfSize, size, 0.48, 0.21, edge)
    block(k * halfSize, -0.33, 0, 0.21, 0.48, size, edge)
  }
  for (let i = -25; i <= 25; i += 2.5) {
    block(i, -0.05, 0, 0.043, 0.01, size, '#3b3560')
    block(0, -0.05, i, size, 0.01, 0.043, '#3b3560')
  }
  for (const [x, z, w, d, y, base = 0, type] of [...walls.slice(4), ...platforms]) {
    const top = Math.min(y * 0.62, 5.8),
      bottom = base * 0.62
    const high = type === 'roof' || type === 'bridge'
    block(x, (top + bottom) / 2, z, w, top - bottom, d, high ? '#425d89' : '#393065')
    block(x, top + 0.035, z, w, 0.075, d, high ? road : type === 'step' ? '#75739f' : roof)
    if (!base && !type && y > 5) {
      block(x, top + 0.2, z, w * 0.64, 0.31, d * 0.58, '#514682')
      block(x, top + 0.38, z, w * 0.58, 0.07, 0.17, edge)
    }
  }
  const geo = new T.BoxGeometry()
  const colors = []
  for (const v of [0.66, 0.77, 1, 0.43, 0.89, 0.73]) for (let n = 0; n < 4; n++) colors.push(v, v, v)
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const board = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true }), blocks.length)
  const transform = new T.Matrix4(),
    tint = new T.Color()
  blocks.forEach(([x, y, z, w, h, d, c], i) => {
    board.setMatrixAt(i, transform.makeScale(w, h, d).setPosition(x, y, z))
    board.setColorAt(i, tint.set(c))
  })
  scene.add(board)
}

// One shared draw order for the whole match. With depth testing off the last
// instance wins at crossings, even when the camera rotates or routes coincide.
export function trails(scene, paths, players) {
  const segments = []
  paths.forEach((points, index) => {
    const color = new T.Color(palette[players[index].id][0])
    for (let i = 1; i < points.length; i++) {
      if (points[i].cut) continue
      const a = points[i - 1],
        b = points[i]
      if (Math.hypot(a.x - b.x, (a.y - b.y) * 0.62, a.z - b.z) < 0.012) continue
      segments.push({ a, b, color })
    }
  })
  segments.sort((a, b) => a.b.t - b.b.t)
  const shape = new T.BoxGeometry()
  const bars = (color, order) => {
    const mesh = new T.InstancedMesh(
      shape,
      new T.MeshBasicMaterial({ color, depthTest: false, depthWrite: false }),
      Math.max(1, segments.length),
    )
    mesh.frustumCulled = false
    mesh.renderOrder = order
    mesh.count = 0
    scene.add(mesh)
    return mesh
  }
  const border = bars('#100c28', 1),
    line = bars('#ffffff', 2)
  const obj = new T.Object3D()
  const times = segments.map((segment, index) => {
    const a = vec(segment.a),
      b = vec(segment.b)
    const length = a.distanceTo(b)
    obj.position.lerpVectors(a, b, 0.5)
    obj.lookAt(b)
    for (const [mesh, scale] of [
      [border, 0.62],
      [line, 0.35],
    ]) {
      obj.scale.set(scale, scale, length + scale * 0.85)
      obj.updateMatrix()
      mesh.setMatrixAt(index, obj.matrix)
    }
    line.setColorAt(index, segment.color)
    return segment.b.t
  })
  let drawn = 0
  return (t) => {
    if (drawn && times[drawn - 1] > t) drawn = 0
    while (drawn < times.length && times[drawn] <= t) drawn++
    line.count = border.count = drawn
  }
}

function pathPin(scene, points, player) {
  const color = palette[player.id][0]
  // Pin labels always face the camera. The moving dot marks the player's position.
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const c = canvas.getContext('2d')
  c.fillStyle = '#100c28'
  c.fillRect(6, 2, 116, 72)
  c.fillStyle = color
  c.fillRect(12, 8, 104, 60)
  c.textAlign = 'center'
  c.fillStyle = '#110e25'
  c.font = 'bold 48px monospace'
  c.fillText('P' + (player.id + 1), 64, 54)
  for (const [radius, shade] of [
    [23, '#0e0820'],
    [17, color],
    [8, '#ffffff'],
  ]) {
    c.beginPath()
    c.arc(64, 101, radius, 0, Math.PI * 2)
    c.fillStyle = shade
    c.fill()
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const pin = new T.Sprite(new T.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false }))
  pin.scale.set(6, 6, 1)
  pin.center.set(0.5, 0.21)
  pin.renderOrder = 3
  scene.add(pin)
  let current = 0
  return (t) => {
    if (!points.length) {
      pin.visible = false
      return
    }
    if (points[current].t > t) current = 0
    while (current + 1 < points.length && points[current + 1].t <= t) current++
    const a = points[current],
      b = points[current + 1]
    pin.position.copy(vec(a))
    if (b && !b.cut) pin.position.lerp(vec(b), (t - a.t) / (b.t - a.t || 1))
    pin.visible = !a.dead || !b
  }
}

export function closeRecap(s) {
  if (s.recap) {
    s.recap.scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
    s.recap = null
  }
  $('roundView')?.remove()
  document.body.classList.remove('review')
}

export function prepareRecap(s) {
  if (!s.history) return
  const prior = s.recap?.start
  closeRecap(s)
  const scene = new T.Scene()
  scene.background = new T.Color('#100c26')
  relief(scene, s.activeArena)
  const paths = [
    trails(scene, s.history.paths, s.players),
    ...s.history.paths.map((points, i) => pathPin(scene, points, s.players[i])),
  ]
  const camera = new T.OrthographicCamera(-37, 37, 37, -37, 0.1, 180)
  $('shade').insertAdjacentHTML(
    'afterbegin',
    '<div id="roundView"><div id="replayTitle"></div><div class="timeline"><span></span><i><b></b></i><time></time></div></div>',
  )
  s.recap = { start: prior ?? performance.now() + 165, scene, camera, paths }
}

export function drawRecap(s) {
  const r = s.recap
  if (!r) return
  const elapsed = performance.now() - r.start
  if (elapsed < 0) return
  document.body.classList.add('review')
  const box = $('roundView'),
    w = box.clientWidth,
    h = box.clientHeight
  const clip = s.film?.final
  const intro = clip ? 1550 : 0
  const kill = elapsed < intro
  const fraction = kill ? elapsed / intro : Math.min(1, (elapsed - intro) / duration)
  const stampSize = [innerWidth, innerHeight, w, h].join()
  if (r.done === stampSize && fraction === 1) return
  if (!w || !h) return
  r.done = fraction === 1 ? stampSize : null
  const renderer = s.renderer
  if (renderer.domElement.width !== innerWidth || renderer.domElement.height !== innerHeight)
    renderer.setSize(innerWidth, innerHeight, false)
  renderer.setScissorTest(false)
  renderer.setClearColor(0x100c26)
  renderer.clear()
  renderer.setScissorTest(true)
  const matchAt = s.history.start + fraction * (s.time - s.history.start)
  box.classList.toggle('final-shot', kill)
  $('replayTitle').textContent = kill
    ? 'KILLCAM · P' + (s.winner + 1)
    : tr('RUNDENWEGE · ', 'ROUND TRAILS · ') + word(maps[s.arena || 0].name).toUpperCase()
  box.querySelector('.timeline span').textContent = kill
    ? tr('ALLE SICHTBAR', 'ALL VISIBLE')
    : stamp(matchAt)
  box.querySelector('time').textContent = kill ? tr('FINALE', 'FINAL HIT') : stamp(s.time)
  box.querySelector('b').style.width = fraction * 100 + '%'
  if (kill) {
    finalShot(s, clip, Math.min(1, fraction * 1.12), 0, 0, w, h)
    return
  }
  const { camera, scene } = r
  const angle = fraction * Math.PI * 2 - 0.55
  const scale = Math.max(78 / w, 65 / Math.max(1, h - 72)) * 0.5
  camera.left = -w * scale
  camera.right = w * scale
  camera.top = h * scale
  camera.bottom = -h * scale
  camera.position.set(45 * Math.sin(angle), 67, 45 * Math.cos(angle))
  camera.lookAt(0, 1, 0)
  camera.updateProjectionMatrix()
  r.paths.forEach((draw) => draw(matchAt))
  renderer.setViewport(0, innerHeight - h, w, h)
  renderer.setScissor(0, innerHeight - h, w, h)
  renderer.render(scene, camera)
}
