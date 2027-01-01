import { tr, word } from './language.js'
import { sound, stopRoundAudio } from './audio.js'
import { beginHistory, recordFilm, recordPaths } from './history.js'
import { closeRecap, prepareRecap, drawRecap } from './recap.js'
import { configure } from './world.js'
import { initProps } from './props.js'
import { init, render } from './render.js'
import { ghost, palette, lookNames } from './art.js'
import { maps } from './themes/index.js'
import { connect, disconnect, saveLocal, receiveWorld, guestSend, transmitPad } from './network.js'
import { invitation } from './transport.js'
const $ = (id) => document.getElementById(id)
const errors = {
  full: [
    'Der Raum ist voll. Der Host kann in der Lobby einen Platz freimachen.',
    'Room full. The host can free a slot in the lobby.',
  ],
  running: [
    'Die Runde läuft. Tritt wieder bei, sobald der Host in der Lobby ist.',
    'Round in progress. Try again when the host returns to the lobby.',
  ],
  lost: ['Verbindung zum Host verloren.', 'Lost connection to the host.'],
  timeout: [
    'Host nicht erreicht. Prüft den Link und ob eure Netzwerke WebSockets erlauben.',
    'Host unreachable. Check the link and whether both networks allow WebSockets.',
  ],
  failed: [
    'Verbindung fehlgeschlagen. Prüft HTTPS und WebSockets.',
    'Connection failed. Check HTTPS and WebSockets.',
  ],
  invalid: ['Ungültiger Einladungslink.', 'Invalid invitation link.'],
  version: [
    'Spieldaten inkompatibel. Ladet die aktuelle Version.',
    'Incompatible game data. Load the latest version.',
  ],
}
function onlineMenu(s, ui, error) {
  const invite = s.invite
  const n = s.net
  const button = (id, label) => '<button id="' + id + '">' + label + '</button>'
  let body = error ? '<p role="alert">' + tr(...errors[error]) + '</p>' : ''
  if (n?.host) {
    body +=
      '<p id="onlineStatus" role="status"></p><input id="inviteLink" readonly aria-label="' +
      tr('Einladungslink', 'Invite link') +
      '">' +
      button('copyInvite', tr('Link kopieren', 'Copy link')) +
      button('closeRoom', tr('Raum schließen', 'Close room')) +
      '<p>' +
      tr(
        'Link privat teilen. Warte, bis deine Gäste in der Lobby zu sehen sind, und starte dann die Runde.',
        'Share privately. Wait for your guests to appear in the lobby, then start the round.',
      ) +
      '</p>'
  } else if (n) {
    body +=
      '<p id="onlineStatus" role="status">' +
      tr('Verbinde mit dem Host …', 'Connecting to host …') +
      '</p>'
  } else {
    body +=
      '<p>' +
      (invite
        ? tr(
            'Du wurdest eingeladen. Drücke A oder klicke auf Beitreten.',
            'You’re invited. Press A or click Join.',
          )
        : tr(
            'Bis zu vier Spieler. Kombiniert lokale Controller mit einem Gast pro weiterem Gerät.',
            'Up to four players. Combine local controllers with one guest per additional device.',
          )) +
      '</p>'
    if (!window.isSecureContext || !crypto.subtle)
      body +=
        '<p>' + tr('Öffne das Spiel in einem Browser über HTTPS.', 'Open the game over HTTPS.') + '</p>'
    else if (invite) body += button('joinRoom', tr('Beitreten', 'Join'))
    else body += button('hostRoom', tr('Raum erstellen', 'Create room'))
    body +=
      '<p class="privacy">' +
      tr(
        'Öffentliche WebSocket-Server übertragen verschlüsselte Spieldaten. Beim direkten Spielen über WebRTC sehen Mitspieler ggf. deine IP-Adresse. Nur mit Freunden spielen.',
        'Public WebSocket servers relay encrypted game data. Players may see your IP address over direct WebRTC connections. Play with trusted friends.',
      ) +
      '</p>'
    if (invite) body += '<p class="privacy">' + ui.warning() + '</p>'
  }
  ui.menu(s, 'Online', body)
  if (n?.host) {
    $('inviteLink').onclick = (e) => e.currentTarget.select()
    $('back').textContent = tr('Zur Lobby', 'Lobby')
    roomStatus(s)
  }
}
function roomStatus(s) {
  const n = s.net
  if (!$('onlineStatus') || s.panel !== 'Online') return
  const connected = n.client?.connected
  if (n.host && n.link && $('inviteLink').value !== n.link) $('inviteLink').value = n.link
  const text =
    n.host && (connected || n.peers.size)
      ? tr('Online · Gäste ', 'Online · Guests ') +
        n.peers.size +
        ' · ' +
        s.slots.filter((v) => v === null).length +
        tr(' frei', ' open')
      : !connected && performance.now() - n.last > 8000
        ? tr(
            'Kein WebSocket-Server erreichbar. Ich versuche es weiter …',
            'No WebSocket server reachable. Retrying …',
          )
        : n.host
          ? tr('Öffne Raum …', 'Opening room …')
          : tr('Verbinde mit dem Host …', 'Connecting to host …')
  if ($('onlineStatus').textContent !== text) $('onlineStatus').textContent = text
}

export function mountOnline(s, ui) {
  if (!$('online')) $('devices').insertAdjacentHTML('afterend', '<button id="online">Online</button>')
  if (s.net?.active) {
    s.net.rebuild = true
    s.net.lobbyStamp = null
    return true
  }
  if (!s.checkedLink && s.mode === 'lobby') {
    s.checkedLink = true
    if (location.hash.startsWith('#join=')) {
      s.invite = invitation(location.hash)
      onlineMenu(s, ui, s.invite ? null : 'invalid')
    }
  }
  return false
}
function leave(s, ui, error) {
  const n = s.net
  disconnect(s)
  if (n?.saved) {
    stopRoundAudio(s)
    closeRecap(s)
    Object.assign(s, n.saved)
    configure(s.activeArena || 0)
    document.exitPointerLock?.()
    s.keys.clear()
    s.fire = false
    sound(s)
  }
  if (!error && location.hash.startsWith('#join=')) {
    s.invite = null
    if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname + location.search)
  }
  ui.menu(s, null)
  ui.lobby(s)
  if (error) onlineMenu(s, ui, error)
}
export function onlineAction(s, id, ui) {
  const n = s.net
  if (n?.active) {
    if (id === 'leaveGame') leave(s, ui)
    else if (id === 'pause' && s.mode === 'play') guestSend(n, { pause: true })
    else if (id === 'guestSkin') guestSend(n, { skin: 1 })
    else if (id === 'guestSound') {
      s.muted = !s.muted
      sound(s)
      n.lobbyStamp = null
      if ($('guestSound'))
        $('guestSound').textContent = s.muted ? tr('Ton an', 'Unmute') : tr('Ton aus', 'Mute')
    } else if (id === 'review' && s.recap) {
      s.recap.start = performance.now()
      s.recap.done = null
    }
    return true
  }
  if (id === 'online') onlineMenu(s, ui)
  else if (id === 'hostRoom' || id === 'joinRoom') {
    if (n || s.panel !== 'Online') return true
    if (id === 'hostRoom') {
      if (!s.slots.some((v) => v === 'keys' || typeof v === 'number')) {
        const seat = s.slots.indexOf(null)
        s.slots[seat < 0 ? 0 : seat] = 'keys'
      }
    }
    connect(s, id === 'joinRoom' ? s.invite : null)
    ui.lobby(s)
    onlineMenu(s, ui)
  } else if (id === 'copyInvite' && n?.host) {
    const field = $('inviteLink'),
      button = $('copyInvite')
    if (n.link) {
      field.value = n.link
      field.select()
      const done = () => {
        button.textContent = tr('Kopiert!', 'Copied!')
      }
      const fallback = () => {
        if (document.execCommand?.('copy')) done()
        else button.textContent = tr('Mit Strg+C kopieren', 'Press Ctrl+C')
      }
      if (navigator.clipboard) navigator.clipboard.writeText(n.link).then(done, fallback)
      else fallback()
    }
  } else if (id === 'closeRoom' || (id === 'back' && s.panel === 'Online' && !n?.host)) leave(s, ui)
  else return false
  return true
}

function guestMenu(s, ui, title, body) {
  ui.menu(s, title, body + '<button id="leaveGame">' + tr('Raum verlassen', 'Leave room') + '</button>')
  $('back').remove()
}
function guestLobby(s, n, ui) {
  const path = n.direct(n.server) ? tr('Direkt', 'Direct') : 'WebSocket'
  const stamp = JSON.stringify([s.slots, s.skins, s.arena, s.nextMode, n.pad, s.impact, path])
  if (n.lobbyStamp === stamp) return
  n.lobbyStamp = stamp
  const seat = n.seat
  const cards = s.slots
    .map(
      (v, i) =>
        '<div style="color:' +
        palette[i][0] +
        '"><canvas></canvas><b>P' +
        (i + 1) +
        '</b><br>' +
        (i === seat ? tr('DU', 'YOU') : v === 'bot' ? 'Bot' : v ? lookNames[s.skins[i]] : '–') +
        '</div>',
    )
    .join('')
  guestMenu(
    s,
    ui,
    'Online · P' + (seat + 1),
    '<strong>' +
      word(maps[s.arena].name) +
      ' · ' +
      word(ui.modes[s.nextMode] || 'Gun Game') +
      ' · ' +
      path +
      '</strong>' +
      '<div id="guests">' +
      cards +
      '</div><p>' +
      tr('Der Host startet die Runde. ', 'The host starts the round. ') +
      (n.pad == null ? tr('A für Controller.', 'Press A for controller.') : 'Controller ' + (n.pad + 1)) +
      '</p>' +
      '<button id="guestSkin">↔ ' +
      lookNames[s.skins[seat]] +
      '</button>' +
      '<button id="guestSound">' +
      tr('Ton', 'Sound') +
      ' · ' +
      (s.muted ? tr('Aus', 'Off') : tr('An', 'On')) +
      '</button>' +
      (s.impact ? '<p class="privacy">' + ui.warning() + '</p>' : ''),
  )
  document.querySelectorAll('#guests canvas').forEach((el, i) => ghost(el, i, s.skins[i], !s.slots[i]))
}

function applyWorld(s, n, ui) {
  const first = !n.active,
    previous = s.mode,
    lastRound = n.round
  const { world, sounds } = receiveWorld(n)
  if (first) {
    n.saved = saveLocal(s)
    n.active = true
    n.pad ??= s.pads.keys().next().value
  }
  const changed = first || previous !== world.mode || lastRound !== n.round
  const build = first || previous === 'lobby' || lastRound !== n.round || n.rebuild
  Object.assign(s, world)
  if (changed) {
    s.keys.clear()
    s.fire = false
    n.dx = n.dy = 0
    n.lobbyStamp = n.lastPad = n.buttons = null
    closeRecap(s)
    if (s.mode !== 'play') document.exitPointerLock?.()
    if (s.mode !== 'end') sound(s, first ? 'join' : undefined)
    $('match').hidden = s.mode === 'lobby'
    $('lobby').hidden = s.mode !== 'lobby'
    ui.menu(s, null)
  }
  if (s.mode === 'lobby') {
    s.history = s.film = null
    return guestLobby(s, n, ui)
  }
  if (build) {
    configure(s.activeArena)
    const temp = { activeArena: s.activeArena }
    initProps(temp)
    n.leaves = temp.props.leaves
    if (first || previous === 'lobby' || lastRound !== n.round || !s.history) beginHistory(s)
    init(s)
    n.rebuild = false
  }
  for (const [i, l] of n.leaves.entries()) l.lift = s.props.leaves[i] || 0
  s.props.leaves = n.leaves
  if (s.mode === 'end' && !changed && !build) return
  if (s.mode !== 'pause') {
    recordPaths(s)
    recordFilm(s)
  }
  if (s.mode === 'play') for (const key of sounds) sound(s, key)
  render(s)
  if (!changed && !build) return
  if (s.mode === 'pause') {
    guestMenu(
      s,
      ui,
      'Pause',
      '<p>' +
        tr('Der Host setzt die Runde fort.', 'Waiting for the host to resume.') +
        '</p><button id="guestSound">' +
        (s.muted ? tr('Ton an', 'Unmute') : tr('Ton aus', 'Mute')) +
        '</button>',
    )
  } else if (s.mode === 'end') {
    stopRoundAudio(s)
    sound(s, 'win')
    guestMenu(
      s,
      ui,
      ui.resultTitle(s),
      ui.scores(s) +
        '<p>' +
        tr('Warte auf den Host …', 'Waiting for host …') +
        '</p>' +
        '<button id="review">X · ' +
        tr('Wiederholung', 'Replay') +
        '</button>',
    )
    prepareRecap(s)
    s.unlock = performance.now() + 3000
    for (const b of $('panel').querySelectorAll('button')) b.disabled = true
  }
}

export function tickOnline(s, ui) {
  const n = s.net,
    now = performance.now()
  if (!n) return
  if (n.error) return leave(s, ui, n.error)
  if (!n.active) roomStatus(s)
  if (n.host) {
    if (n.changed) {
      n.changed = false
      if (s.mode === 'lobby') {
        ui.lobby(s)
        sound(s, 'join')
      }
    }
    if (n.pause || n.lost != null) {
      if (s.mode === 'play' || s.mode === 'pause') ui.pause(s)
      n.pause = false
      n.lost = null
    }
  } else if (now - n.last > (n.active && s.mode !== 'lobby' ? 15000 : 45000))
    leave(s, ui, n.active ? 'lost' : 'timeout')
  else if (n.buffer && n.seat != null) {
    try {
      applyWorld(s, n, ui)
    } catch (e) {
      console.warn('Ghostshot online', e)
      leave(s, ui, 'version')
    }
  }
}
export function guestFrame(s, ui) {
  const n = s.net
  if (s.mode === 'play') {
    const pad = document.hidden ? {} : ui.controls(s, { source: n.pad ?? 'keys' })
    transmitPad(n, pad, performance.now())
  } else if (s.mode === 'end') {
    if (performance.now() >= s.unlock && $('review')?.disabled) {
      $('review').disabled = $('leaveGame').disabled = false
      $('review').focus()
    }
    drawRecap(s)
  }
}
