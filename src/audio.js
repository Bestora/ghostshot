import { icon } from './icons.js'
import { tr } from './language.js'
const $ = (id) => document.getElementById(id)
const storageKey = 'ghostshot.audio'
const channels = ['master', 'volume', 'effects']
const level = (s) => (s.muted ? 0 : s.master)
const percent = (value) => Math.round(value * 100) + '%'

function slider(id, channel, name, value) {
  return `<label class="level"><span>${name}</span><input type="range" id="${id}" data-level="${channel}" min="0" max="1" step=".01" value="${value}" aria-label="${name}" aria-valuetext="${percent(value)}"><output for="${id}">${percent(value)}</output></label>`
}

export function mixer(s) {
  return `<section class="mixer"><div><strong>${tr('Lautstärke', 'Volume')}</strong><button id="mixMute">${muteText(s)}</button></div>
    ${slider('master', 'master', tr('Gesamt', 'Master'), level(s))}
    ${slider('volume', 'volume', tr('Musik', 'Music'), s.volume)}
    ${slider('effects', 'effects', tr('Effekte', 'Effects'), s.effects)}</section>`
}

const muteText = (s) => (s.muted ? tr('Ton einschalten', 'Unmute') : tr('Stummschalten', 'Mute'))

export function refreshAudio(s) {
  const button = $('audio')
  button.title = muteText(s)
  button.setAttribute('aria-label', button.title)
  button.innerHTML = icon(s.muted ? 'muted' : 'audio')
  if ($('mixMute')) $('mixMute').textContent = muteText(s)
  $('quickVolume').setAttribute('aria-label', tr('Gesamtlautstärke', 'Master volume'))
  for (const input of document.querySelectorAll('input[data-level]')) {
    const key = input.dataset.level
    const value = key === 'master' ? level(s) : s[key]
    if (input.valueAsNumber !== value) input.value = value
    input.setAttribute('aria-valuetext', percent(value))
    input.nextElementSibling.value = percent(value)
  }
}

// The master fader remembers its last non-zero position when muted. Individual
// music and effects levels remain relative to it, including clips already playing.
function applyMix(s) {
  if (s.music) s.music.volume = level(s) * s.volume
  for (const pool of Object.values(s.clips || {}))
    for (const clip of pool) clip.volume = level(s) * s.effects
  refreshAudio(s)
  try {
    const { master, volume, effects, muted } = s
    localStorage.setItem(storageKey, JSON.stringify({ master, volume, effects, muted }))
  } catch {
    /* Storage is optional in private windows and offline files. */
  }
  sound(s)
}

export function toggleMute(s) {
  s.muted = !s.muted
  $('toast').hidden = true
  applyMix(s)
}

export function initAudio(s) {
  if (s.master == null) {
    s.master = 1
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      if (saved && !s.music && s.mode === 'lobby') {
        for (const key of channels) {
          const value = saved[key]
          if (Number.isFinite(value) && value >= 0 && value <= 1 && (key !== 'master' || value > 0))
            s[key] = value
        }
        s.muted = saved.muted === true
      }
    } catch {
      /* Use the session's defaults. */
    }
  }
  if (!$('quickVolume'))
    $('audio').insertAdjacentHTML(
      'afterend',
      slider('quickVolume', 'master', tr('Gesamtlautstärke', 'Master volume'), level(s)),
    )
  const adjust = ({ target }) => {
    const key = target.dataset.level
    if (!channels.includes(key)) return
    const value = target.valueAsNumber
    if (key === 'master') s.muted = value === 0
    if (key !== 'master' || value > 0) s[key] = value
    applyMix(s)
  }
  // Replace rather than accumulate handlers when a running match is updated.
  $('quickVolume').oninput = $('panel').oninput = adjust
  refreshAudio(s)
}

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
// The reef has no recordings of its own and keeps the standard mix and shot.
export const audioTheme = (theme) => (theme === 'reef' ? '' : theme || '')
export function sound(s, key) {
  // A held trigger and late audio callbacks must never restart the battle mix over the results.
  if (s.mode === 'end' && key !== 'win') return
  if (s.mode !== 'end') {
    const theme = s.mode === 'lobby' ? '' : audioTheme(s.theme)
    if (!s.music || (s.song || '') !== theme) {
      s.music?.pause()
      s.pendingMusic = false
      s.song = theme
      s.music = track(theme ? 'themes/' + theme + '.mp3' : 'ghostshot.mp3')
      s.music.loop = true
    }
    s.music.volume = level(s) * s.volume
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
  const own = audioTheme(s.theme)
  const themed = key === 'shot' && own
  const pool = (clips[themed ? 'shot-' + own : key] ??= [])
  let effect = pool.find((clip) => clip.paused || clip.ended)
  if (!effect) {
    if (pool.length >= 5) return
    effect = track(themed ? 'themes/' + own + '-shot.mp3' : 'sfx/' + key + '.mp3')
    pool.push(effect)
  }
  effect.loop = false
  effect.volume = level(s) * s.effects
  effect.currentTime = 0
  effect.play().catch(() => {})
}
