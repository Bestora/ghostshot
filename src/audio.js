import { tr } from './language.js'
const $ = (id) => document.getElementById(id)
export function stopRoundAudio(s) {
  $('toast').hidden = true
  s.music?.pause()
  for (const pool of Object.values(s.clips || {})) {
    for (const clip of pool) {
      clip.loop = false
      clip.pause()
      clip.currentTime = 0
    }
  }
}

function track(path) {
  return new Audio(window.offlineAudio?.[path] || path)
}
export function sound(s, key) {
  // A held trigger and late audio callbacks must never restart the battle mix over the results.
  if (s.mode === 'end' && key !== 'win') return
  if (s.mode !== 'end') {
    const theme = s.mode === 'lobby' ? '' : s.theme || ''
    if (!s.music || (s.song || '') !== theme) {
      s.music?.pause()
      s.pendingMusic = false
      s.song = theme
      s.music = track(theme ? '/themes/' + theme + '.mp3' : '/ghostshot.mp3')
      s.music.loop = true
    }
    s.music.volume = s.muted ? 0 : s.volume
    if (s.music.paused && !s.muted && !s.pendingMusic) {
      s.pendingMusic = true
      s.music
        .play()
        .then(() => {
          $('toast').hidden = true
        })
        .catch((error) => {
          if (s.mode === 'end' || error.name === 'AbortError') return
          $('toast').textContent = tr('Für Ton einmal ins Fenster klicken', 'Click once to enable audio')
          $('toast').hidden = false
        })
        .finally(() => {
          s.pendingMusic = false
        })
    }
  }
  if (s.muted || !key) return
  const clips = (s.clips ??= {})
  const themed = key === 'shot' && s.theme
  const pool = (clips[themed ? 'shot-' + s.theme : key] ??= [])
  let effect = pool.find((clip) => clip.paused || clip.ended)
  if (!effect) {
    if (pool.length >= 5) return
    effect = track(themed ? '/themes/' + s.theme + '-shot.mp3' : '/sfx/' + key + '.mp3')
    pool.push(effect)
  }
  effect.loop = false
  effect.volume = s.effects
  effect.currentTime = 0
  effect.play().catch(() => {})
}
