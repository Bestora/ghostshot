import { arsenal } from './arsenal.js'

export const impactDuration = 245
const ink = '#100a25'
const paper = '#fff6db'

// A single impulse for each burst. Sustained automatic fire retains mechanical
// recoil, without repeatedly flashing the whole viewport or disturbing aim.
export function kick(p, time) {
  const age = time - p.burstAt
  if (!(age >= 0 && age < 0.29)) return 0
  const gun = arsenal[p.burstWeapon]
  const power = gun.blast ? 1.22 : gun.delay < 0.4 ? 0.65 : 1
  const t = age / 0.29
  return power * (1 - t) ** 2 * Math.cos(t * 5)
}

function rumble(p, hit) {
  if (typeof p.source !== 'number') return
  try {
    const motor = navigator.getGamepads?.()[p.source]?.vibrationActuator
    motor
      ?.playEffect?.('dual-rumble', {
        duration: hit ? 135 : 80,
        weakMagnitude: hit ? 0.55 : 0.36,
        strongMagnitude: hit ? 0.85 : 0.42,
      })
      ?.catch(() => {})
  } catch {
    // Browsers and controllers can decline haptics independently of input.
  }
}

function polygon(ctx, color, ...points) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  ctx.closePath()
  ctx.fill()
}

function rush(ctx, w, h, color, hit) {
  const m = Math.min(w, h)
  const count = hit ? 94 : 54
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * (i + 0.21 * Math.sin(i * 7))) / count
    const radius = 0.51 / Math.max(Math.abs(Math.cos(a)) / w, Math.abs(Math.sin(a)) / h)
    const span = radius * (0.012 + (0.066 * ((i * 17) % 19)) / 19)
    const tip = hit
      ? m * (0.075 + (0.27 * ((i * 13) % 17)) / 17)
      : radius * (0.5 + (0.39 * ((i * 13) % 17)) / 17)
    ctx.save()
    ctx.rotate(a)
    polygon(ctx, ink, radius * 1.1, -span, tip, 0, radius * 1.1, span * 0.9)
    if (i % 3 !== 0)
      polygon(
        ctx,
        i % 5 === 0 ? paper : color,
        radius * 1.1,
        -span * 0.58,
        tip * 1.1,
        0,
        radius * 1.1,
        span * 0.25,
      )
    ctx.restore()
  }
}

function muzzle(ctx, m, color, gun) {
  ctx.save()
  const size = m * (gun.blast ? 0.158 : gun.bow ? 0.093 : 0.127)
  if (gun.melee) {
    ctx.rotate(-0.56)
    polygon(ctx, ink, -m * 0.58, m * 0.12, 0, -m * 0.08, m * 0.58, -m * 0.11, 0, m * 0.055)
    polygon(ctx, color, -m * 0.58, m * 0.12, 0, -m * 0.058, m * 0.58, -m * 0.11, 0, m * 0.04)
    polygon(ctx, paper, -m * 0.46, m * 0.09, 0, -m * 0.036, m * 0.46, -m * 0.087, 0, m * 0.02)
  } else {
    ctx.translate(m * 0.116, m * 0.115)
    ctx.rotate(-0.48)
    ctx.scale(size, size * 0.82)
    // An angled shock ring with sharp inked points, a hot core and flying sparks.
    for (const [radius, fill] of [
      [1.14, ink],
      [1, color],
      [0.69, '#ffb742'],
      [0.46, paper],
    ]) {
      const points = []
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12
        const r = radius * (i % 2 ? 0.41 : 1.04 + Math.sin(i * 7) * 0.46)
        points.push(r * Math.cos(a), r * Math.sin(a))
      }
      polygon(ctx, fill, ...points)
    }
    for (let i = 0; i < 13; i++) {
      ctx.rotate((2 * Math.PI) / 13)
      const r = 1.05 + 0.45 * Math.sin(i * 4)
      polygon(ctx, ink, r, -0.12, r + 0.9, 0, r, 0.12)
      polygon(ctx, i % 2 ? paper : color, r, -0.07, r + 0.68, 0, r, 0.07)
    }
    ctx.lineWidth = 0.055
    ctx.strokeStyle = paper
    ctx.beginPath()
    ctx.ellipse(0, 0, 1.43, 0.88, 0, 0.22, 4.9)
    ctx.stroke()
  }
  ctx.restore()
}

function freeze(ctx, player, m, color) {
  ctx.rotate(Math.PI * 0.25)
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2)
    if (player.struck) {
      polygon(ctx, ink, m * 0.04, 0, m * 0.2, m * 0.064, m * 0.62, -m * 0.02, m * 0.2, -m * 0.028)
      polygon(ctx, color, m * 0.04, 0, m * 0.2, m * 0.042, m * 0.5, -m * 0.01, m * 0.2, -m * 0.01)
    } else {
      ctx.fillStyle = ink
      ctx.fillRect(m * 0.022, -m * 0.023, m * 0.13, m * 0.046)
      ctx.fillStyle = paper
      ctx.fillRect(m * 0.03, -m * 0.012, m * 0.113, m * 0.024)
      ctx.fillStyle = color
      ctx.fillRect(m * 0.157, -m * 0.012, m * 0.035, m * 0.024)
    }
  }
}

export function showImpact(view, player, state, world, x, y, width, height, color) {
  const canvas = view.querySelector('canvas')
  if (!state.impact) {
    canvas.hidden = true
    return
  }
  const hit = player.impactAt != null && state.time - player.impactAt <= 0.06
  const at = hit ? player.impactAt : player.burstAt
  if (at == null || state.time - at > 0.06 || canvas.dataset.at === String(at)) return
  canvas.dataset.at = at
  rumble(player, hit)
  for (const a of canvas.getAnimations()) a.cancel()
  canvas.hidden = false
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0'
  canvas.width = Math.min(width, 960)
  canvas.height = Math.round((canvas.width * height) / width)
  const w = canvas.width,
    h = canvas.height,
    m = Math.min(w, h)
  const ctx = canvas.getContext('2d')
  if (hit) {
    ctx.filter = 'grayscale(100%) contrast(380%) brightness(82%)'
    ctx.drawImage(world, x, y, width, height, 0, 0, w, h)
    ctx.filter = 'none'
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.translate(w / 2, h / 2)
  rush(ctx, w, h, color, hit)
  if (hit) freeze(ctx, player, m, color)
  else muzzle(ctx, m, color, arsenal[player.burstWeapon])
  const animation = canvas.animate(
    [
      {
        opacity: 1,
        transform: hit ? 'scale(1.13) rotate(-1.6deg)' : 'scale(1)',
      },
      {
        opacity: hit ? 1 : 0.8,
        transform: hit ? 'scale(1.04)' : 'scale(1.08)',
        offset: hit ? 0.38 : 0.23,
      },
      { opacity: 0, transform: hit ? 'scale(1)' : 'scale(1.34)' },
    ],
    hit ? impactDuration : 205,
  )
  animation.onfinish = () => {
    canvas.hidden = true
  }
}
