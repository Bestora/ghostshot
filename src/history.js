// Saved only in the match session. Paused frames never advance the recording.
export function beginHistory(s) {
  s.history = { start: s.time, next: s.time, period: 0.1, paths: s.players.map(() => []) }
  s.film = null
  recordPaths(s)
  recordFilm(s)
}

export function recordPaths(s) {
  const h = s.history
  if (!h) return
  const due = s.time >= h.next || s.mode === 'end'
  if (due) h.next = s.time + h.period
  for (const [i, p] of s.players.entries()) {
    const points = h.paths[i]
    const prev = points.at(-1)
    const dead = !!p.dead
    const cut =
      !prev || prev.dead || Math.hypot(p.x - prev.x, p.z - prev.z) > Math.max(3, 24 * (s.time - prev.t))
    if (prev && prev.dead && dead) continue
    if (!due && !dead && !cut) continue
    points.push({ x: p.x, y: p.y, z: p.z, t: s.time, cut, dead })
  }
  // Even very long matches keep both ends and every life break.
  if (h.paths.some((points) => points.length > 4800)) {
    h.paths = h.paths.map((points) =>
      points.filter((p, i) => i % 2 === 0 || p.dead || p.cut || i === points.length - 1),
    )
    h.period *= 2
  }
}

// Keep ~1.3 seconds of poses and projectiles. Simultaneous deaths share the same samples.
export function recordFilm(s) {
  const film = (s.film ??= { recent: [], kills: {} })
  let hit = false
  for (const p of s.players) {
    if (!p.dead) delete film.kills[p.id]
    else if (!film.kills[p.id]) hit = true
  }
  const last = film.recent.at(-1)
  if (!hit && last && s.time - last.time < 1 / 35) return
  const snapshot = {
    crates: s.crates?.slice(),
    decoys: s.decoys?.slice(),
    shocks: s.shocks?.slice(),
    cue: s.director?.current ?? null,
    time: s.time,
    players: s.players.map(
      ({ id, x, y, z, yaw, pitch, roll, hook, crouch, weapon, zoom, draw, lastFire, dead }) => ({
        id,
        x,
        y,
        z,
        yaw,
        pitch,
        roll,
        hook,
        crouch,
        weapon,
        zoom,
        draw,
        lastFire,
        dead,
      }),
    ),
    shots: s.shots.map((o) => ({ ...o })),
    traces: s.traces.map((o) => ({ ...o })),
    blast: s.blast && { ...s.blast },
    loot: s.pickups.map((item) => item.available <= s.time),
  }
  film.recent.push(snapshot)
  while (film.recent[0].time < s.time - 1.32) film.recent.shift()
  if (!hit) return
  for (const p of s.players) {
    if (!p.dead || film.kills[p.id]) continue
    const index = s.players.findIndex((o) => o.id === p.killer)
    if (index < 0 || film.recent.length < 2) continue
    const clip = {
      index,
      victim: p.id,
      hitAt: s.time,
      weapon: p.lethalWeapon,
      samples: film.recent.slice(),
    }
    film.kills[p.id] = clip
    if (s.mode === 'end' && p.killer === s.winner) film.final = clip
  }
}

export function playback(clip, progress) {
  const { samples, hitAt, index, victim } = clip
  const t = samples[0].time + Math.min(1, Math.max(0, progress)) * (hitAt - samples[0].time)
  const next = samples.findIndex((f) => f.time >= t)
  const b = samples[next < 0 ? samples.length - 1 : next]
  const a = samples[Math.max(0, (next < 0 ? samples.length - 1 : next) - 1)]
  const mix = (t - a.time) / (b.time - a.time || 1)
  const near = mix < 0.5 ? a : b
  const players = near.players.map((pose, i) => {
    const p = a.players[i],
      q = b.players[i],
      o = { ...pose }
    if (Math.hypot(p.x - q.x, p.z - q.z) < 2.5) {
      for (const key of ['x', 'y', 'z', 'yaw', 'pitch', 'roll']) o[key] = p[key] + mix * (q[key] - p[key])
    }
    if (o.id === victim) o.dead = 0
    if (i === index && near === samples.at(-1)) o.weapon = clip.weapon ?? p.weapon
    return o
  })
  return { ...near, time: t, players }
}
