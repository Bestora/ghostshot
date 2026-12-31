// Build one hollow, high-contrast cutout per skin. The original sprite is never
// drawn to the HUD. A dark rim keeps the white and coloured bands clear on snow.
export function scanSprite(source, color) {
  const edge = document.createElement('canvas'),
    pad = 8
  const w = (edge.width = source.width + 2 * pad),
    h = (edge.height = source.height + 2 * pad)
  const ctx = edge.getContext('2d')
  for (const [r, tint] of [
    [7, '#100824'],
    [5, color],
    [2, '#ffffff'],
  ]) {
    const layer = document.createElement('canvas')
    layer.width = w
    layer.height = h
    const c = layer.getContext('2d')
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        if (i * i + j * j <= r * r) c.drawImage(source, pad + i, pad + j)
      }
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = tint
    c.fillRect(0, 0, w, h)
    ctx.drawImage(layer, 0, 0)
  }
  ctx.globalCompositeOperation = 'destination-out'
  ctx.drawImage(source, pad, pad)
  return { edge, color, scale: (2.15 * h) / source.height }
}

function arrow(ctx, x, y, angle, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(9, 0)
  ctx.lineTo(-6, -8)
  ctx.lineTo(-3, 0)
  ctx.lineTo(-6, 8)
  ctx.closePath()
  ctx.lineJoin = 'round'
  ctx.lineWidth = 6
  ctx.strokeStyle = '#100824'
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.strokeStyle = 'white'
  ctx.stroke()
  ctx.fillStyle = color
  ctx.fill()
  ctx.restore()
}

// Draw *after* the 3D pass into the scanning player's own viewport. No raycast,
// depth buffer, fog, far clip or other player's camera can occlude this layer.
export function drawScan(canvas, game, viewer, w, h) {
  canvas.hidden = false
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, w, h)
  ctx.imageSmoothingEnabled = false
  const { camera, actors } = game.gfx
  const focal = (camera.projectionMatrix.elements[5] * h) / 2
  const min = Math.min(w, h)
  const base = Math.min(98, Math.max(62, min * 0.145), min * 0.32)
  const text = Math.round(Math.min(17, Math.max(11, min * 0.029)))
  ctx.font = 'bold ' + text + 'px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const labels = []
  game.players.forEach((p, i) => {
    if (p === viewer || p.dead) return
    const {
      spirit,
      outline: { edge, color, scale },
    } = actors[i]
    const v = spirit.position.clone().applyMatrix4(camera.matrixWorldInverse)
    const distance = Math.round(v.length())
    const depth = Math.max(0.01, -v.z)
    let dx = (v.x * focal) / depth,
      dy = (-v.y * focal) / depth
    const off = v.z >= 0 || Math.abs(dx) >= w / 2 || Math.abs(dy) >= h / 2
    const size = off ? base * 0.8 : Math.min(min * 0.64, Math.max(base, (scale * focal) / depth))
    const width = (size * edge.width) / edge.height
    if (off) {
      // A target directly behind the player always points down.
      if (v.z >= 0) {
        dx = v.x
        dy = Math.max(0.01, v.z)
      }
      const limitX = Math.max(1, w / 2 - base * 0.48 - 19)
      const limitY = Math.max(1, h / 2 - base * 0.41 - 20)
      const ratio = Math.max(Math.abs(dx) / limitX, Math.abs(dy) / limitY)
      dx /= ratio
      dy /= ratio
    }
    const x = Math.round(w / 2 + dx),
      y = Math.round(h / 2 + dy)
    ctx.drawImage(
      edge,
      Math.round(x - width / 2),
      Math.round(y - size / 2),
      Math.round(width),
      Math.round(size),
    )
    if (off) {
      const a = Math.atan2(dy, dx)
      arrow(ctx, x + Math.cos(a) * (width / 2 + 5), y + Math.sin(a) * (size / 2 + 5), a, color)
    }
    const name = 'P' + (p.id + 1) + ' · ' + distance + 'm'
    const half = Math.ceil(ctx.measureText(name).width / 2) + 5
    const lx = Math.round(Math.max(half + 4, Math.min(w - half - 4, x)))
    const above = y - size * 0.48 - text * 0.7
    const below = y + size * 0.5 + text
    const preferBelow = above < text + 3 || (off && dy < -Math.abs(dx))
    const offsets = [0, text + 10, (text + 10) * 2]
    const positions = preferBelow ? [below, above] : [above, below]
    const candidates = positions.flatMap((origin) =>
      offsets.map((d) => Math.round(origin + (origin < y ? -d : d))),
    )
    const fits = (ly) => ly >= text + 2 && ly <= h - text - 2
    const free = (ly) =>
      !labels.some((b) => Math.abs(b.x - lx) < b.half + half + 4 && Math.abs(b.y - ly) < text + 9)
    const ly = candidates.find((v) => fits(v) && free(v)) ?? candidates.find(fits) ?? Math.round(h / 2)
    labels.push({ x: lx, y: ly, half, color, name })
  })
  for (const { x, y, half, color, name } of labels) {
    ctx.fillStyle = '#0d0927'
    ctx.fillRect(x - half - 2, y - text / 2 - 5, half * 2 + 4, text + 10)
    ctx.fillStyle = color
    ctx.fillRect(x - half, y - text / 2 - 3, half * 2, text + 6)
    ctx.fillStyle = '#100824'
    ctx.fillText(name, x, y + 1)
  }
}
