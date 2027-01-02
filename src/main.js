import { broadcast, guestSend, remoteControls } from './network.js'
import { mountOnline, onlineAction, tickOnline, guestFrame } from './online.js'
import { startCrates } from './crates.js'
import { initLanguage, changeLanguage, languageLabel, tr, word } from './language.js'
import { controlsHelp, rules } from './help.js'
import { initParty, eventIds, eventName, eventHint, enabledEvents, gaps, replan } from './scenarios.js'
import { initAudio, mixer, refreshAudio, toggleMute, sound, stopRoundAudio } from './audio.js'
import { beginHistory, recordPaths, recordFilm } from './history.js'
import { installMovers } from './movers.js'
import { initProps } from './props.js'
import { closeRecap, prepareRecap, drawRecap } from './recap.js'
import { impactDuration } from './impact.js'
import '@fontsource/press-start-2p/latin.css'
import '@fontsource/space-grotesk/latin-700.css'
import './style.css'
import { logo, ghost, palette, nextLook, lookNames } from './art.js'
import { enableGunGame, updateStages } from './arsenal.js'
import { stock } from './pickups.js'
import { maps } from './themes/index.js'
import { configure } from './world.js'
import { start, step, moveToStreet, free } from './sim.js'
import { init, render } from './render.js'
import { skyline } from './sky.js'
import { underwater } from './layouts/index.js'
import { swimHint } from './swim.js'
import { icon } from './icons.js'
import {
  direction,
  focusLobby,
  focusPanel,
  navigateLobby,
  navigatePanel,
  padMode,
  scrollPanel,
} from './menu.js'

export const api = 1
const $ = (id) => document.getElementById(id)
const name = (v) =>
  v === 'remote'
    ? '● Online'
    : v === 'keys'
      ? icon('pad') + tr(' Beitreten', ' Join')
      : v === 'bot'
        ? icon('bot') + tr(' Bot entfernen', ' Remove bot')
        : v === null
          ? icon('bot') + tr(' Bot hinzufügen', ' Add bot')
          : icon('pad') + ' Controller ' + (v + 1)
const modes = { gun: 'Gun Game', classic: 'Jeder gegen jeden', rogue: 'Roguelike', horde: 'Zombie-Koop' }
const ui = { lobby, menu, pause, controls, warning, modes, resultTitle, scores }
function lobby(s) {
  if (s.net?.active) return
  if ($('online')) {
    $('online').textContent = s.net?.host ? '● Online · ' + s.net.peers.size : 'Online'
    $('online').classList.toggle('hosting', !!s.net?.host)
  }

  refreshAudio(s)
  $('settings').title = word('Einstellungen')
  $('screen').title = word('Vollbild')
  $('pause').title = tr('Spiel pausieren', 'Pause game')
  for (const id of ['settings', 'screen', 'pause']) $(id).setAttribute('aria-label', $(id).title)
  $('lobby').hidden = s.mode !== 'lobby'
  $('match').hidden = s.mode === 'lobby'
  $('devices').innerHTML =
    icon('pad') +
    (s.denied
      ? tr('Controller blockiert', 'Controllers blocked')
      : s.pads.size + tr(' Controller', s.pads.size === 1 ? ' controller' : ' controllers'))
  $('devices').setAttribute('aria-label', $('devices').textContent + ' · ' + word('Steuerung'))
  $('settings').innerHTML = icon('settings')
  $('screen').innerHTML = icon('screen')
  $('pause').innerHTML = icon('pause')
  $('start').innerHTML = icon('play') + tr('SPIEL STARTEN', 'START GAME')
  if (!$('mode')) $('start').insertAdjacentHTML('afterend', '<button id="mode"></button>')
  $('mode').innerHTML = '<b>X</b>' + word(modes[s.nextMode || 'gun'])
  if (!$('district')) $('mode').insertAdjacentHTML('afterend', '<button id="district"></button>')
  $('district').innerHTML =
    '<b>Y</b>' +
    word(maps[s.arena || 0].name) +
    ' <span class="mapIndex">' +
    ((s.arena || 0) + 1) +
    '/' +
    maps.length +
    '</span>'
  if (!$('mapHint'))
    document.querySelector('.join').insertAdjacentHTML('afterend', '<div id="mapHint"></div>')
  $('mapHint').textContent = swimHint()
  $('mapHint').hidden = !underwater(s.arena || 0)
  if (!$('impactHint'))
    document.querySelector('.join').insertAdjacentHTML('afterend', '<div id="impactHint"></div>')
  $('impactHint').textContent = warning() + tr(' · Pause → RB zum Abschalten', ' · Pause → RB to disable')
  $('impactHint').hidden = !s.impact
  $('controls').innerHTML = icon('pad') + word('Steuerung')
  $('rules').innerHTML = icon('book') + word('Spielregeln')
  if (!s.slots.some((v) => typeof v === 'number')) {
    s.lobbyKey = 'start'
    document.querySelector('.join').innerHTML = tr(
      'Zum Beitreten <b class="a">A</b> am Controller drücken',
      'Press <b class="a">A</b> on your controller to join',
    )
  }
  $('slots').innerHTML = s.slots
    .map(
      (source, i) => `<div class="slot ${source === null ? 'empty' : ''}" style="--pc:${palette[i][0]}">
   <h2>${tr('SPIELER', 'PLAYER')} ${i + 1}</h2>
   <button data-id="${i}" class="sprite" aria-label="${source === null ? tr('Bot hinzufügen', 'Add bot') : tr('Aussehen ändern', 'Change style')}"><canvas></canvas></button>
   <button data-slot="${i}" class="source" title="${source === null ? tr('Bot hinzufügen', 'Add bot') : source === 'keys' ? tr('Controller verbinden', 'Connect controller') : tr('Platz freigeben', 'Free slot')}">${name(source)}</button></div>`,
    )
    .join('')
  document.querySelectorAll('.sprite canvas').forEach((el, i) => {
    ghost(el, i, s.skins[i], s.slots[i] === null)
    const card = el.closest('.slot')
    if (s.slots[i] !== null)
      el.insertAdjacentHTML('afterend', '<span class="lookName">' + lookNames[s.skins[i]] + '</span>')
    card.querySelector(typeof s.slots[i] === 'number' ? '.sprite' : '.source').id = 'seat' + i
  })
  focusLobby(s)
}
function menu(s, title, content) {
  $('shade').hidden = !title
  $('lobby').inert = $('match').inert = !!title
  s.panel = title
  if (title) {
    const help =
      title === 'Online' || s.net?.active
        ? tr('✛ Auswahl · A Bestätigen', '✛ Select · A Confirm')
        : title === 'Einstellungen'
          ? tr('↕ Auswahl · ↔ Wert · A Bestätigen · B Zurück', '↕ Select · ↔ Adjust · A Confirm · B Back')
          : s.mode === 'end' || s.mode === 'pause'
            ? tr('✛ Auswahl · A Bestätigen · B Zurück', '✛ Select · A Confirm · B Back')
            : tr('↕ Scrollen · A / B Schließen', '↕ Scroll · A / B Close')
    $('panel').innerHTML =
      `<h2 id="heading"></h2><div class="pad-help">${help}</div>${content}<button id="back">${s.mode === 'end' ? tr('Zur Lobby', 'Back to lobby') : s.mode === 'pause' ? tr('Fortsetzen', 'Resume') : tr('Schließen', 'Close')}</button>`
    $('heading').textContent = word(title)
    const first = $('visibility') || $('panel').querySelector('button')
    first.focus({ preventScroll: true })
    $('panel').scrollTop = 0
  } else focusLobby(s)
}
function nextSession(s) {
  if (s.legacyGerman) {
    s.legacyGerman = false
    initLanguage(s)
  }
}
function begin(s) {
  nextSession(s)
  closeRecap(s)
  if (s.slots.every((x) => x === null || x === 'bot')) s.slots[0] = 'keys'
  start(s)
  if (s.net?.host) {
    s.net.round++
    s.net.loading = new Set(s.net.peers.keys())
    s.net.readyBy = performance.now() + 40000
  }
  beginHistory(s)
  sound(s)
  init(s)
  lobby(s)
  menu(s, null)
  if (s.net?.loading?.size) {
    render(s)
    $('match').insertAdjacentHTML(
      'beforeend',
      '<div id="readyWait" role="status">' + tr('Arena wird geladen …', 'Loading arena …') + '</div>',
    )
  }
  if (s.slots.includes('keys'))
    $('world')
      .requestPointerLock?.()
      ?.catch(() => {})
}
const visibility = ['Echo', 'Unsichtbar', 'Sichtbar', 'Dauer-Echo']
const speeds = [1, 0.75, 0.5, 1.25, 1.5]
function warning() {
  return tr(
    '⚠ Epilepsiewarnung · Starke Lichteffekte und Kamerabewegung',
    '⚠ Epilepsy warning · Intense lighting and camera motion',
  )
}
const yesNo = (value) => (value ? tr('An', 'On') : tr('Aus', 'Off'))
function optionText(s, id) {
  if (id === 'language') return '<b>↔</b>' + languageLabel(s)
  if (id === 'shuffle')
    return '<b>↔</b>' + 'Gun Game · ' + (s.shuffle ? tr('Zufall', 'Shuffle') : tr('Klassisch', 'Classic'))
  if (id === 'cratesOn') return '<b>↔</b>' + tr('Waffenkisten · ', 'Weapon crates · ') + yesNo(s.cratesOn)
  if (id === 'gadgets')
    return '<b>↔</b>' + tr('Nebenfähigkeiten · ', 'Secondary abilities · ') + yesNo(s.gadgets)
  if (id === 'specialAmmo')
    return '<b>↔</b>' + tr('Spezialmunition · ', 'Special ammo · ') + yesNo(s.specialAmmo)
  if (id === 'eventList')
    return (
      '<b>' +
      (s.eventsOpen ? '−' : '+') +
      '</b>' +
      tr('Szenarien', 'Scenarios') +
      ' · ' +
      enabledEvents(s).length +
      '/' +
      eventIds.length
    )
  if (id === 'pace') {
    const [min, max] = gaps[s.pace]
    return '<b>↔</b>' + tr('Abstand', 'Break') + ' · ' + min + '–' + max + ' s'
  }
  if (id === 'requested')
    return (
      '<b>↔</b>' +
      tr('Als Nächstes', 'Up next') +
      ' · ' +
      (s.requested ? eventName(s.requested) : tr('Zufall', 'Random'))
    )
  if (id === 'allEvents')
    return (
      '<b>↔</b>' +
      (enabledEvents(s).length
        ? tr('Alle ausschalten', 'Disable all')
        : tr('Alle einschalten', 'Enable all'))
    )
  if (eventIds.includes(id)) {
    const key = id === 'aliens' ? 'LT' : id === 'dinosaurs' ? 'RT' : '↔'
    return (
      '<b>' +
      key +
      '</b><span>' +
      eventName(id) +
      '<small>' +
      eventHint(id) +
      '</small></span><i class="' +
      (s[id] ? 'on' : 'off') +
      '">' +
      yesNo(s[id]) +
      '</i>'
    )
  }
  if (id === 'visibility')
    return '<b>X</b>' + tr('Sicht · ', 'Visibility · ') + word(visibility[s.visibility])
  if (id === 'speed')
    return '<b>Y</b>' + tr('Projektile · ', 'Projectiles · ') + Math.round(s.speed * 100) + ' %'
  return '<b>RB</b>Impact Frames · ' + yesNo(s.impact)
}
function optionButton(s, id) {
  return `<button class="option" id="${id}">${optionText(s, id)}</button>`
}
function options(s) {
  return (
    ['visibility', 'speed', 'impact'].map((id) => optionButton(s, id)).join('') +
    '<div class="impact-warning">' +
    warning() +
    '</div>'
  )
}
function scenarios(s) {
  const fixed = underwater(s.mode === 'lobby' ? s.arena : s.activeArena)
  const keys = [
    ...(s.mode === 'lobby' ? ['shuffle'] : []),
    'specialAmmo',
    'gadgets',
    'cratesOn',
    ...(fixed ? [] : ['eventList']),
  ]
  if (!fixed && s.eventsOpen) {
    keys.push('allEvents')
    const ids = enabledEvents(s)
    if (ids.length) keys.push('pace', 'requested')
    keys.push(...eventIds.filter((id) => id !== 'jackpot' || s.specialAmmo))
  }
  return '<div class="scenarios">' + keys.map((id) => optionButton(s, id)).join('') + '</div>'
}

function changeParty(s, id, delta) {
  const focus = document.activeElement?.id
  if (id === 'eventList') s.eventsOpen = !s.eventsOpen
  else if (id === 'allEvents') {
    const on = !enabledEvents(s).length
    for (const k of eventIds) s[k] = on
  } else if (id === 'pace') s.pace = (s.pace + delta + gaps.length) % gaps.length
  else if (id === 'requested') {
    const choices = [null, ...enabledEvents(s)]
    s.requested =
      choices[(choices.indexOf(s.requested ?? null) + delta + choices.length) % choices.length]
  } else {
    s[id] = !s[id]
    if (id === 'cratesOn' && s.mode === 'pause') {
      for (const p of s.players) p.mods = []
      startCrates(s)
    }
    if (id === 'gadgets' && !s.gadgets) for (const p of s.players || []) p.item = null
    if (id === 'specialAmmo' && !s.specialAmmo)
      for (const p of s.players || []) {
        p.ammo = null
        p.rounds = 0
      }
  }
  if (!['eventList', 'shuffle', 'gadgets', 'cratesOn'].includes(id)) replan(s)
  const controls = document.querySelector('.scenarios')
  if (controls) {
    controls.outerHTML = scenarios(s)
    focusPanel($(focus) || $(id) || $('eventList'))
  }
}
function pause(s) {
  const selected =
    s.panel === 'Pause' && $('panel').contains(document.activeElement)
      ? document.activeElement.id
      : 'back'
  s.mode = 'pause'
  s.fire = false
  document.exitPointerLock?.()
  const missing = s.players.filter((p) => typeof p.source === 'number' && !s.pads.has(p.source))
  const hint = missing.length
    ? tr('<p>Controller für ', '<p>Missing controller for ') +
      missing.map((p) => 'P' + (p.id + 1)).join(', ') +
      tr(
        ' fehlt. Verbinden und mit A übernehmen.</p>',
        '. Connect another controller and press A to take over.</p>',
      )
    : ''
  menu(
    s,
    'Pause',
    (s.net?.lost != null
      ? '<p>P' +
        (s.net.lost + 1) +
        tr(' hat den Raum verlassen. Ein Bot übernimmt.', ' left the room. A bot takes over.') +
        '</p>'
      : '') +
      hint +
      (underwater(s.activeArena)
        ? '<p>' +
          swimHint() +
          '</p><p>' +
          tr(
            'Das Riff bleibt die ganze Runde gleich. Zufällige Szenarien sind hier aus.',
            'The reef stays the same all round. Random scenarios are off here.',
          ) +
          '</p>'
        : '') +
      options(s) +
      scenarios(s) +
      mixer(s) +
      '<button id="home">' +
      tr('Zur Lobby', 'Back to lobby') +
      '</button>',
  )
  focusPanel($(selected) || $('back'))
  if (missing.length) $('panel').scrollTop = 0
}
function home(s) {
  nextSession(s)
  closeRecap(s)
  s.history = s.film = null
  document.exitPointerLock?.()
  s.mode = 'lobby'
  s.net?.loading?.clear()
  $('readyWait')?.remove()
  sound(s)
  s.lobbyKey = 'start'
  s.slots = s.slots.map((x) => (typeof x === 'number' && !s.pads.has(x) ? null : x))
  lobby(s)
  menu(s, null)
}
function showSettings(s) {
  menu(
    s,
    'Einstellungen',
    optionButton(s, 'language') +
      options(s) +
      '<label>' +
      tr('Punkte im freien Spiel', 'Free-for-all score limit') +
      ' <input id="goal" type="number" min="1" max="30" value="' +
      (s.scoreLimit || 5) +
      '"></label>' +
      mixer(s) +
      '<label>' +
      tr('Empfindlichkeit', 'Sensitivity') +
      '<input id="sensitivity" type="range" min=".2" max="2" step=".01" value="' +
      s.sensitivity +
      '"></label>' +
      (underwater(s.arena)
        ? '<p>' + tr('Festes Szenario · Unterwasser', 'Fixed scenario · Underwater') + '</p>'
        : '') +
      scenarios(s),
  )
}
function action(s, id, button, delta = 1) {
  if (s.mode === 'end' && performance.now() < s.unlock) return
  if (id === 'review' && s.recap) {
    s.recap.start = performance.now()
    s.recap.done = null
    return
  }
  if (id === 'audio' || id === 'mixMute') return toggleMute(s)
  sound(s, 'click')
  if (onlineAction(s, id, ui)) return
  if (id === 'home' || (id === 'back' && s.mode === 'end')) return home(s)
  if (id === 'back') {
    if (s.mode === 'pause') {
      if (s.players.some((p) => typeof p.source === 'number' && !s.pads.has(p.source))) return
      s.mode = 'play'
      if (s.slots.includes('keys'))
        $('world')
          .requestPointerLock?.()
          ?.catch(() => {})
    }
    menu(s, null)
  }
  if (id === 'pause') pause(s)
  if (id === 'start' || id === 'again') begin(s)
  if (id === 'screen') {
    const fallback = () =>
      menu(
        s,
        'Vollbild',
        tr(
          '<p>Der Browser erlaubt Vollbild hier nur per Tastatur oder Mausklick. Schließe diesen Hinweis und klicke oben auf das Vollbildsymbol oder drücke F11.</p>',
          '<p>Your browser requires a keypress or mouse click for fullscreen. Close this message and click the fullscreen button above, or press F11.</p>',
        ),
      )
    if (document.fullscreenElement) document.exitFullscreen().catch(fallback)
    else if (!document.fullscreenEnabled || navigator.userActivation?.isActive === false) fallback()
    else document.documentElement.requestFullscreen().catch(fallback)
  }
  if (id === 'mode') {
    const keys = Object.keys(modes)
    s.nextMode = keys[(keys.indexOf(s.nextMode || 'gun') + delta + keys.length) % keys.length]
    lobby(s)
  }
  if (id === 'district') {
    s.arena = ((s.arena || 0) + delta + maps.length) % maps.length
    lobby(s)
  }
  if (
    eventIds.includes(id) ||
    [
      'eventList',
      'allEvents',
      'shuffle',
      'specialAmmo',
      'gadgets',
      'cratesOn',
      'requested',
      'pace',
    ].includes(id)
  )
    return changeParty(s, id, delta)
  if (id === 'visibility' || id === 'speed' || id === 'impact') {
    if (id === 'visibility') {
      s.visibility = (s.visibility + delta + visibility.length) % visibility.length
      for (const p of s.players || []) p.pulse = 0
    } else if (id === 'speed')
      s.speed = speeds[(speeds.indexOf(s.speed) + delta + speeds.length) % speeds.length]
    else {
      s.impact = s.impact === false
      $('impactHint').hidden = !s.impact
    }
    if ($(id)) $(id).innerHTML = optionText(s, id)
  }
  if (id === 'settings') showSettings(s)
  if (id === 'language') {
    readSettings(s)
    changeLanguage(s, delta)
    lobby(s)
    showSettings(s)
    focusPanel($('language'))
    return
  }
  if (id === 'rules') menu(s, 'Spielregeln', rules(s.scoreLimit || 5))
  if (id === 'devices' && s.denied) {
    menu(
      s,
      'Controller',
      tr(
        '<p>Der Browser sperrt den Gamepad-Zugriff. Öffne Ghostshot direkt in einem eigenen Tab über HTTPS oder als lokale Datei und drücke A.</p>',
        '<p>The browser is blocking controller access. Open Ghostshot in its own tab over HTTPS or as a local file, then press A.</p>',
      ),
    )
    return
  }
  if (id === 'controls' || id === 'devices') menu(s, 'Steuerung', controlsHelp())
  const data = button?.dataset
  if (data?.slot !== undefined || data?.id !== undefined) {
    const i = Number(data.slot ?? data.id)
    if (s.slots[i] === 'remote') return action(s, 'online')
    if (data.slot !== undefined && s.slots[i] === 'keys') {
      menu(
        s,
        'Beitreten',
        tr(
          '<p>Xbox-Controller per Bluetooth oder USB verbinden. Schließe diesen Hinweis und drücke auf jedem Controller einmal A. Mit der Menü-Taste startet ihr.</p><p>Ohne Controller startet das Spiel im Übungsmodus mit Maus und Tastatur.</p>',
          '<p>Connect Xbox controllers over Bluetooth or USB. Close this message and press A on each controller. Press Menu to start.</p><p>Without controllers, you can practice with a mouse and keyboard.</p>',
        ),
      )
      return
    }
    if (data.id !== undefined && s.slots[i] !== null) s.skins[i] = nextLook(s.skins[i])
    else {
      s.slots[i] = s.slots[i] === null ? 'bot' : null
      if (s.net?.host && !s.slots.some((v) => typeof v === 'number' || v === 'keys')) s.slots[i] = 'keys'
    }
    lobby(s)
  }
}
export function input(s, e) {
  if (e.type === 'mousedown' || e.type === 'keydown') padMode(false)
  if (e.type === 'resize') skyline($('sky'))
  if ((e.type === 'mousedown' || e.type === 'keydown') && !$('toast').hidden) sound(s)
  if (s.mode === 'end' && e.type === 'keydown' && (e.repeat || performance.now() < s.unlock)) {
    e.preventDefault()
    return
  }
  if (e.type === 'click' && e.target.closest('button')) {
    const button = e.target.closest('button')
    action(s, button.id, button)
  }
  if (e.type === 'keydown') {
    s.keys.add(e.code)
    if (e.repeat) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (s.panel) action(s, 'back')
      else if (s.mode === 'play') action(s, 'pause')
    } else if (
      e.code === 'Enter' &&
      s.mode === 'lobby' &&
      !s.panel &&
      !document.activeElement.matches('button')
    ) {
      e.preventDefault()
      action(s, 'start')
    }
  }
  if (e.type === 'keyup') s.keys.delete(e.code)
  if (e.type === 'blur') {
    s.fire = false
    s.keys.clear()
  }
  if (s.mode === 'play') {
    const n = s.net?.active ? s.net : null
    const p = s.players.find((o) => o.source === 'keys')
    if (!p) return
    if (e.type === 'mousedown' && e.target === $('world')) {
      if (!document.pointerLockElement)
        $('world')
          .requestPointerLock?.()
          ?.catch(() => {})
      s.fire = true
    }
    if (e.type === 'mouseup') s.fire = false
    if (e.type === 'mousemove' && (document.pointerLockElement || s.fire)) {
      const dx = e.movementX * 0.0026 * s.sensitivity,
        dy = -e.movementY * 0.0022 * s.sensitivity
      if (n) {
        n.dx += dx
        n.dy += dy
      } else {
        p.yaw += dx
        p.pitch += dy
      }
    }
  }
}
function lobbyPad(s, id, joined, press, move) {
  if (joined === -1) {
    if (!press(0)) return
    // A new pad always claims a seat, even when another pad has focused a button.
    let slot = s.slots.indexOf('keys')
    if (slot < 0) slot = s.slots.indexOf(null)
    if (slot < 0) slot = s.slots.indexOf('bot')
    if (slot >= 0) {
      s.slots[slot] = id
      sound(s, 'join')
      lobby(s)
    }
    return
  }
  if (press(1)) {
    s.slots[joined] =
      s.net?.host && !s.slots.some((v) => typeof v === 'number' && v !== id) ? 'keys' : null
    sound(s, 'click')
    lobby(s)
  } else if (press(9)) action(s, 'start')
  else if (press(2)) action(s, 'mode')
  else if (press(3) || press(5)) action(s, 'district')
  else if (press(4)) action(s, 'district', null, -1)
  else if (press(0)) {
    const button = $(s.lobbyKey || 'start')
    action(s, button.id, button)
  } else if (move && navigateLobby(s, joined, move) === 'skin') {
    s.skins[joined] = nextLook(s.skins[joined], move.x)
    lobby(s)
  }
}

function panelPad(s, id, joined, press, move) {
  if (s.mode === 'end' && press(2)) return action(s, 'review')
  if (!s.net?.active && s.mode === 'pause' && press(0) && joined < 0) {
    const p = s.players.find((p) => typeof p.source === 'number' && !s.pads.has(p.source))
    if (p) {
      p.source = id
      s.slots[p.id] = id
      pause(s)
      return
    }
  }
  if (press(9) || press(1)) return action(s, 'back')
  if ($('panel').querySelector('.option')) {
    if (press(2)) return action(s, 'visibility')
    if (press(3)) return action(s, 'speed')
    if (press(5)) return action(s, 'impact')
    if ($('eventList')) {
      if (press(6)) return action(s, 'aliens')
      if (press(7)) return action(s, 'dinosaurs')
    }
  }
  if (press(0)) {
    const el = document.activeElement
    if (el.matches('button:enabled') && $('panel').contains(el)) action(s, el.id, el)
    else if (el.matches('input')) navigatePanel({ y: 1 })
    else $('panel').querySelector('button:enabled')?.focus()
  } else if (move) navigatePanel(move, (key, delta) => action(s, key, null, delta))
}

function poll(s, dt) {
  let pads = []
  try {
    pads = Array.from(navigator.getGamepads?.() || []).filter((p) => p?.connected !== false && p)
  } catch {
    if (!s.denied) {
      s.denied = true
      lobby(s)
    }
  }
  const scope = s.panel || s.mode
  for (const idx of s.pads.keys())
    if (!pads.some((p) => p.index === idx)) {
      s.pads.delete(idx)
      if (s.net?.active && s.net.pad === idx) {
        s.net.pad = undefined
        s.net.lobbyStamp = null
        if (s.mode === 'play') guestSend(s.net, { pause: true })
      }
      if (s.slots.includes(idx)) {
        if (s.mode === 'lobby')
          s.slots[s.slots.indexOf(idx)] =
            s.net?.host && !s.slots.some((v) => typeof v === 'number' && v !== idx) ? 'keys' : null
        else if (s.mode === 'play' || s.mode === 'pause') pause(s)
      }
      lobby(s)
    }
  for (const pad of pads) {
    const id = pad.index
    const old = s.pads.get(id)
    const buttons = pad.buttons.map((b) => b.pressed)
    const press = (i) => buttons[i] && !old?.buttons[i]
    const state = { buttons, axes: pad.axes }
    // Holding A to confirm a menu must never also jump in the first gameplay frame.
    state.blockFire = buttons[7] && (scope !== 'play' || old?.blockFire)
    state.blockWarp = buttons[2] && (scope !== 'play' || old?.blockWarp)
    state.blockSecondary = buttons[11] && (scope !== 'play' || old?.blockSecondary)
    state.blockSlide = buttons[1] && (scope !== 'play' || old?.blockSlide)
    state.blockHook = buttons[5] && (scope !== 'play' || old?.blockHook)
    state.blockJump = buttons[0] && (scope !== 'play' || old?.blockJump)
    const locked = s.mode === 'end' && performance.now() < s.unlock
    const move = direction(state, old, s.mode === 'play' || locked ? null : scope)
    s.pads.set(id, state)
    if (!old) {
      lobby(s)
      if (s.mode === 'pause' && s.slots.includes(id)) pause(s)
    }
    // A second pad must not confirm an action on a freshly opened screen in the same frame.
    if (locked || scope !== (s.panel || s.mode)) continue
    if (s.net?.active) {
      const n = s.net
      if (n.pad == null && press(0)) {
        n.pad = id
        n.lobbyStamp = null
        state.blockJump = true
        continue
      }
      if (n.pad !== id) continue
      if (s.mode === 'play') {
        if (press(9)) guestSend(n, { pause: true })
        continue
      }
      if (s.mode === 'lobby' && move?.x && !document.activeElement?.matches('input[type=range]')) {
        guestSend(n, { skin: move.x })
        continue
      }
    }
    const joined = s.slots.indexOf(id)
    if (s.mode === 'play') {
      if (press(9) && joined >= 0) {
        padMode(true)
        pause(s)
      }
      continue
    }
    if (s.panel) scrollPanel(state, dt)
    if (!move && !buttons.some((_, i) => press(i))) continue
    padMode(true)
    if (s.panel) {
      const joining = press(0) && document.activeElement?.id === 'joinRoom'
      panelPad(s, id, joined, press, move)
      if (joining && s.net) s.net.pad = id
    } else if (s.mode === 'lobby') lobbyPad(s, id, joined, press, move)
  }
}
function controls(s, p) {
  if (p.source === 'remote') return remoteControls(s, p)
  if (p.source === 'keys') {
    const k = (key) => Number(s.keys.has(key))
    return {
      forward: k('KeyW') - k('KeyS'),
      side: k('KeyD') - k('KeyA'),
      turn: k('ArrowRight') - k('ArrowLeft'),
      look: k('ArrowUp') - k('ArrowDown'),
      echo: k('KeyQ'),
      warp: k('KeyX'),
      slide: k('KeyC'),
      hook: k('KeyR'),
      secondary: k('KeyG'),
      choice: k('Digit1') ? 1 : k('Digit2') ? 2 : k('Digit3') ? 3 : 0,
      zoom: k('ShiftLeft'),
      switch: k('KeyE'),
      fire: k('KeyF') || s.fire,
      jump: k('Space'),
    }
  }
  const pad = s.pads.get(p.source)
  if (!pad) return {}
  const axis = (i) =>
    Math.abs(pad.axes[i]) > 0.15 ? (Math.sign(pad.axes[i]) * (Math.abs(pad.axes[i]) - 0.15)) / 0.85 : 0
  return {
    forward: -axis(1),
    side: axis(0),
    turn: axis(2),
    look: -axis(3),
    zoom: pad.buttons[6],
    switch: pad.buttons[3],
    fire: pad.buttons[7] && !pad.blockFire,
    jump: pad.buttons[0] && !pad.blockJump,
    echo: pad.buttons[4],
    choice: pad.buttons[14] ? 1 : pad.buttons[12] ? 2 : pad.buttons[15] ? 3 : 0,
    slide: pad.buttons[1] && !pad.blockSlide,
    secondary: pad.buttons[11] && !pad.blockSecondary,
    hook: pad.buttons[5] && !pad.blockHook,
    warp: pad.buttons[2] && !pad.blockWarp,
  }
}
export function mount(s) {
  initLanguage(s)
  initAudio(s)
  initParty(s)
  s.impact ??= true
  if (mountOnline(s, ui)) return
  if (s.mode === 'end') stopRoundAudio(s)
  s.visibility ??= 0
  s.speed ??= 1
  configure(s.activeArena || 0)
  if (!s.padsOnly) {
    const pads = s.slots.filter((v) => typeof v === 'number').length
    const key = s.slots.indexOf('keys')
    if (pads && key >= 0) {
      s.slots[key] = null
      if (s.mode === 'play' || s.mode === 'pause') {
        const human = s.players.find((p) => p.source === 'keys')
        if (s.players.length > 2) s.players = s.players.filter((p) => p !== human)
        else if (human) human.source = 'bot'
        s.fire = false
        document.exitPointerLock?.()
      }
    }
    s.padsOnly = true
  }
  if (!s.cityRelease) {
    s.cityRelease = true
    s.nextMode = 'gun'
    if (s.mode === 'play' || s.mode === 'pause') {
      for (const p of s.players) moveToStreet(p)
      enableGunGame(s)
    } else if (s.mode === 'end') {
      for (const p of s.players) p.weapon = 0
      s.shots = []
    }
  }
  if (!s.flightRelease) {
    s.flightRelease = true
    s.shots = []
    s.traces = []
    if (s.gunGame && ['play', 'pause'].includes(s.mode)) enableGunGame(s)
    for (const p of s.players || []) p.draw = 0
  }
  updateStages(s)
  if (!s.history && (s.mode === 'play' || s.mode === 'pause')) beginHistory(s)
  logo($('logo'))
  skyline($('sky'))
  lobby(s)
  if (s.mode !== 'lobby') {
    if (s.mode !== 'end') s.players.forEach(moveToStreet)
    stock(s, free, s.pickups)
    installMovers(s)
    if (!s.crates) startCrates(s)
    if (!s.props) initProps(s)
    init(s)
    render(s)
  }
  if (s.panel === 'Einstellungen') {
    readSettings(s)
    showSettings(s)
  }
  if (s.mode === 'pause') pause(s)
  if (s.mode === 'end' && s.history) prepareRecap(s)
}
function winLock(s) {
  const left = Math.max(0, Math.ceil((s.unlock - performance.now()) / 1000))
  const timer = $('countdown')
  if (!timer) return
  for (const b of $('panel').querySelectorAll('button')) b.disabled = left > 0
  timer.textContent = left ? tr('Weiter in ', 'Continue in ') + left + ' s' : ''
  if (!left) {
    timer.remove()
    $('again').focus()
  }
}
function readSettings(s) {
  s.sensitivity = Number($('sensitivity').value)
  s.scoreLimit = s.goal = Math.max(1, Math.min(30, Math.round(Number($('goal').value))))
}
function resultTitle(s) {
  return s.horde
    ? s.horde.won
      ? tr('Team gewinnt!', 'Team victory!')
      : tr('Überrannt!', 'Overrun!')
    : 'P' + (s.winner + 1) + tr(' gewinnt!', ' wins!')
}
function scores(s) {
  return s.players
    .slice()
    .sort((a, b) => b.score - a.score)
    .map(
      (p) =>
        '<p style="color:' +
        palette[p.id][0] +
        '">' +
        tr('Spieler ', 'Player ') +
        (p.id + 1) +
        ' · ' +
        p.score +
        '</p>',
    )
    .join('')
}
export function frame(s, dt) {
  tickOnline(s, ui)
  if (s.net?.active) {
    poll(s, dt)
    guestFrame(s, ui)
    return
  }
  if (s.mode === 'end') {
    winLock(s)
    drawRecap(s)
  }
  poll(s, dt)
  if (s.panel === 'Einstellungen') readSettings(s)
  if (s.mode === 'play') {
    // Don't give the host a head start while another device is building the arena.
    if (s.net?.loading?.size && performance.now() < s.net.readyBy) {
      broadcast(s, s.net, performance.now())
      return
    }
    if (s.net?.loading) {
      s.net.loading = null
      $('readyWait')?.remove()
    }
    step(
      s,
      dt,
      (p) => controls(s, p),
      (key) => {
        sound(s, key)
        if (s.net?.host && s.net.peers.size) s.net.sounds[key] = s.net.seq + 1
      },
    )
    recordPaths(s)
    recordFilm(s)
    if (s.mode === 'end') stopRoundAudio(s)
    render(s)
    if (s.mode === 'end') {
      document.exitPointerLock?.()
      sound(s, 'win')
      s.fire = false
      menu(
        s,
        resultTitle(s),
        scores(s) +
          '<p id="countdown"></p><button id="review">X · ' +
          tr('Wiederholung', 'Replay') +
          '</button><button id="again">' +
          tr('Revanche', 'Rematch') +
          '</button>',
      )
      prepareRecap(s)
      // Start the full lock after drawing the final hit, even on a slow GPU.
      if (s.impact)
        $('shade').animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], impactDuration)
      s.unlock = performance.now() + 3000
      winLock(s)
    }
  }
  if (s.net?.host) broadcast(s, s.net, performance.now())
}
