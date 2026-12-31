export const impactDuration = 165

// Hold just the two affected views for a few frames. Gameplay and input keep running.
export function showImpact(view, player, state, world, x, y, width, height, color) {
  const canvas = view.querySelector('canvas')
  if (!state.impact) {
    canvas.hidden = true
    return
  }
  if (
    player.impactAt == null ||
    state.time - player.impactAt > 0.06 ||
    canvas.dataset.at === String(player.impactAt)
  )
    return
  canvas.dataset.at = player.impactAt
  canvas.hidden = false
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0'
  canvas.width = Math.min(width, 880)
  canvas.height = Math.round((canvas.width * height) / width)
  const w = canvas.width,
    h = canvas.height,
    m = Math.min(w, h)
  const ctx = canvas.getContext('2d')
  ctx.filter = 'grayscale(100%) contrast(220%) brightness(74%)'
  ctx.drawImage(world, x, y, width, height, 0, 0, w, h)
  ctx.filter = 'none'
  ctx.globalCompositeOperation = 'screen'
  ctx.fillStyle = color + '42'
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  ctx.translate(w / 2, h / 2)
  // Narrow, uneven shards frame the frozen image, leaving the crosshair clear.
  for (let i = 0; i < 64; i++) {
    const a = (2 * Math.PI * i) / 64
    const radius = 0.51 / Math.max(Math.abs(Math.cos(a)) / w, Math.abs(Math.sin(a)) / h)
    const span = radius * (0.012 + (0.058 * ((i * 17) % 11)) / 10)
    const inner = m * (0.11 + ((i * 13) % 17) * 0.024)
    ctx.save()
    ctx.rotate(a)
    ctx.fillStyle = i % 4 === 0 ? '#fffcec' : i % 2 ? '#0c0924' : color
    ctx.beginPath()
    ctx.moveTo(radius * 1.1, -span)
    ctx.lineTo(inner, 0)
    ctx.lineTo(radius * 1.1, span * 0.7)
    ctx.fill()
    ctx.restore()
  }
  if (!player.struck) {
    ctx.rotate(Math.PI / 4)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#111028'
      ctx.fillRect(m * 0.025, -m * 0.012, m * 0.065, m * 0.024)
      ctx.fillStyle = '#fff9c9'
      ctx.fillRect(m * 0.025, -m * 0.006, m * 0.06, m * 0.012)
      ctx.rotate(Math.PI / 2)
    }
  }
  canvas.animate([{ opacity: 1 }, { opacity: 1, offset: 0.36 }, { opacity: 0 }], impactDuration)
}
