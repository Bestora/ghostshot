import { crateHint, traitName, traitColor, crateModels } from './crates.js'
import { gadgets, gadgetModels } from './secondary.js'
import { eye, centre } from './mobility.js'
import { tether } from './cable.js'
import { tr, word } from './language.js'
import { hordeModels } from './horde.js'
import { offer } from './rogue.js'
import { district } from './themes/index.js'
import { underwater } from './layouts/index.js'
import { reefScene } from './reef.js'
import { swimKeys } from './swim.js'
import { customizeWeapon, themeName } from './themeWeapons.js'
import { showCue } from './scenarios.js'
import { eventModels } from './events.js'
import { deckModels } from './movers.js'
import { propModels } from './props.js'
import { playback } from './history.js'
import { flightMeshes } from './flight.js'
import { scanSprite, drawScan } from './outline.js'
import { scanActive, visibleTo } from './sim.js'
import { showImpact, kick } from './impact.js'
import { pickupModels, bonuses, available } from './pickups.js'
import { plateHint, routeLights } from './routes.js'
import { wildModel, animateWild } from './wildModels.js'
import * as T from 'three'
import { city } from './city.js'
import { skyLife } from './skyLife.js'
import { arsenal, blaster, ammoTypes } from './arsenal.js'
import { palette, ghost } from './art.js'
const color = (i) => palette[i][0]
export function init(s) {
  s.gfx?.scene.traverse((o) => {
    o.geometry?.dispose()
    o.material?.map?.dispose()
    o.material?.dispose()
    if (o.isInstancedMesh) o.dispose()
  })
  const renderer = (s.renderer ??= new T.WebGLRenderer({
    canvas: document.querySelector('#world'),
    antialias: false,
  }))
  renderer.autoClear = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(76, 1, 0.04, 122)
  scene.background = new T.Color('#45286d')
  scene.fog = new T.FogExp2('#794994', 0.027)
  const cube = new T.BoxGeometry()
  const box = (parent, x, y, z, w, h, d, shade, lit = false) => {
    const m = new T.Mesh(
      cube,
      lit ? new T.MeshBasicMaterial({ color: shade }) : new T.MeshLambertMaterial({ color: shade }),
    )
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    parent.add(m)
    return m
  }
  const water = underwater(s.activeArena)
  scene.add(new T.HemisphereLight(water ? 0xc8fff4 : 0xffeeff, water ? 0x2d5f8f : 0xa69bfc, 1.7))
  const sun = new T.DirectionalLight(water ? '#e4ffe9' : '#ffeddb', 2)
  sun.position.set(6, 10, 3)
  scene.add(sun)
  let reef
  if (water) {
    scene.background = new T.Color('#0a4a6b')
    // The scenery has its own water haze. This thin fog only tints ghosts and loot.
    scene.fog = new T.FogExp2('#0d5679', 0.011)
    scene.userData.reef = true
    reef = reefScene(T, scene, s.activeArena)
  } else if (s.theme) district(T, scene, s.theme, s.activeArena)
  else city(T, scene, s.activeArena)
  const blast = new T.Mesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ color: '#ff9c46', transparent: true, opacity: 0.6, wireframe: true }),
  )
  scene.add(blast)
  const actors = s.players.map((p) => {
    const canvas = document.createElement('canvas')
    ghost(canvas, p.id, s.skins[p.id])
    const map = new T.CanvasTexture(canvas)
    map.magFilter = T.NearestFilter
    const spirit = new T.Sprite(new T.SpriteMaterial({ map, transparent: true }))
    spirit.scale.set(2.45, 2.15, 1)
    scene.add(spirit)
    const outline = scanSprite(canvas, color(p.id))
    const guns = arsenal.map((_, id) => {
      const gun = (id < 9 ? blaster : wildModel)(T, box, id, color(p.id), palette[p.id][2])
      if (s.theme) customizeWeapon(T, gun, id, s.theme, color(p.id))
      camera.add(gun)
      return gun
    })
    return { spirit, outline, guns, cable: tether(T, scene, color(p.id)) }
  })
  scene.add(camera)
  const match = document.getElementById('match')
  if (!document.getElementById('eventHUD'))
    match.insertAdjacentHTML('beforeend', '<aside id="eventHUD" hidden><b></b><span></span></aside>')
  s.gfx = {
    cueBar: document.getElementById('eventHUD'),
    scene,
    camera,
    actors,
    blast,
    crates: crateModels(T, scene),
    gadgets: gadgetModels(T, scene, actors, s.players),
    props: water ? () => {} : propModels(T, scene),
    decks: deckModels(T, scene, s.activeArena, reef?.turtle),
    events: eventModels(T, scene),
    horde: s.horde ? hordeModels(T, scene) : null,
    skyLife: reef ? reef.update : s.theme ? () => {} : skyLife(T, scene, s.activeArena),
    // The reef draws its own vents and currents.
    routes: water ? () => {} : routeLights(T, scene, s.activeArena),
    flight: flightMeshes(T, scene),
    loot: pickupModels(T, scene, s.pickups),
  }
  document.querySelector('#views').innerHTML = s.players
    .map(
      (p) =>
        `<div class="view" style="--pc:${color(p.id)}"><strong><span></span><span class="traits" hidden></span></strong><div class="reticle">+</div><small></small><div class="notice"></div><div class="ammo" hidden></div><div class="abilities" hidden></div><div class="trade" hidden></div><canvas hidden aria-hidden="true"></canvas><canvas class="scan" hidden aria-hidden="true"></canvas></div>`,
    )
    .join('')
}

function sceneFrame(game, s) {
  const { blast } = game.gfx
  game.gfx.events(game, s.time, s === game ? game.director?.current : (s.cue ?? null))
  game.gfx.crates(s)
  game.gfx.gadgets(s)
  game.gfx.decks(s.time)
  game.gfx.skyLife(s.time)
  game.gfx.routes(s.time)
  game.gfx.flight(s)
  blast.visible = s.blast?.life > 0
  if (blast.visible) {
    blast.position.set(s.blast.x, s.blast.y, s.blast.z)
    blast.scale.setScalar((0.3 - s.blast.life) * 12)
  }
  const rules = s.loot ? { ...game, time: Infinity } : s
  game.gfx.loot.forEach(({ mesh, ring }, i) => {
    mesh.visible = ring.visible = s.loot
      ? s.loot[i] && available(rules, game.pickups[i])
      : available(s, s.pickups[i])
    mesh.rotation.y = s.time * 1.78
    mesh.position.y = game.pickups[i].y + 1.15 + Math.sin(s.time * 3 + i) * 0.15
  })
}

function perspective(game, s, i, x, y, width, height, reveal) {
  const { camera, scene, actors } = game.gfx
  const renderer = game.renderer
  const h = renderer.domElement.height
  const p = s.players[i]
  renderer.setViewport(x, h - y - height, width, height)
  renderer.setScissor(x, h - y - height, width, height)
  renderer.clear()
  camera.aspect = width / height
  const punch = game.impact && !reveal && !p.dead ? kick(p, s.time) : 0
  camera.fov = p.zoom ? 35 + punch * 2 : 76 + punch * 8 + (p.crouch || 0) * 6 + (p.hook ? 4 : 0)
  camera.updateProjectionMatrix()
  camera.position.set(p.x, eye(p), p.z)
  camera.rotation.set(p.pitch, -p.yaw, (p.roll || 0) - 0.036 * punch, 'YXZ')
  const scan = !reveal && scanActive(s, p)
  actors.forEach(({ spirit, guns, cable }, j) => {
    const o = s.players[j]
    spirit.visible = !scan && (reveal ? i !== j && !o.dead : visibleTo(s, p, o))
    spirit.position.set(o.x, centre(o), o.z)
    spirit.scale.y = 2.15 - 0.92 * (o.crouch || 0)
    cable(o, camera, i === j, spirit.visible)
    guns.forEach((gun, k) => {
      gun.visible = i === j && !p.dead && !p.down && k === p.weapon && !p.zoom
      if (gun.visible) {
        const recoil = Math.max(0, 1 - (s.time - (p.lastFire ?? -1)) / 0.18)
        if (k >= 9) animateWild(gun, k, s.time, recoil)
        gun.position.set(
          Math.min(0.27, camera.aspect * 0.26),
          -0.255 + Math.sin(s.time * 3) * 0.005,
          -0.655 + 0.046 * recoil,
        )
        gun.rotation.set(0.16 * recoil, 0.23, -0.025)
        if (arsenal[k].melee) {
          const swing = Math.sin(Math.PI * Math.min(1, (s.time - (p.lastFire ?? -1)) / 0.34))
          gun.position.set(
            Math.min(0.27, camera.aspect * 0.31) - swing * 0.35,
            -0.3 + swing * 0.11,
            -0.59,
          )
          gun.rotation.set(-0.47 - swing * 0.78, 0.18, -0.34 + swing * 1.72)
        }
        if (arsenal[k].bow) {
          const draw = p.draw || 0
          gun.rotation.set(0, 0.15, -0.29)
          gun.position.set(Math.min(0.18, camera.aspect * 0.19), -0.135, -0.72)
          for (const dir of [-1, 1]) {
            const str = gun.getObjectByName(dir > 0 ? 'top' : 'base')
            const off = 0.06 + draw * 0.26
            str.rotation.x = -dir * Math.atan2(off, 0.35)
            str.position.z = 0.118 + off * 0.5
            str.scale.y = Math.hypot(0.35, off)
          }
          gun.getObjectByName('shaft').position.z = -0.16 + draw * 0.26
          gun.getObjectByName('tip').position.z = -0.54 + draw * 0.26
        }
        if (punch && !arsenal[k].melee) {
          gun.position.z += 0.069 * punch
          gun.position.y += 0.033 * punch
          gun.rotation.x += 0.26 * punch
          gun.rotation.z -= 0.12 * punch
        }
        gun.scale.setScalar(0.91)
      }
    })
  })
  renderer.render(scene, camera)
}
export function finalShot(s, clip, progress, x, y, w, h) {
  const frame = playback(clip, progress)
  sceneFrame(s, frame)
  perspective(s, frame, clip.index, x, y, w, h, true)
}

export function render(s) {
  const renderer = s.renderer
  const w = innerWidth,
    h = innerHeight
  if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false)
  s.gfx.horde?.(s)
  s.gfx.props(s)
  showCue(s.gfx.cueBar, s)
  let live = false
  const n = s.players.length
  renderer.setScissorTest(true)
  const views = document.querySelector('#views').children
  s.players.forEach((p, i) => {
    const wide = n === 1 || (n === 2 && w / h < 1.38) || (n === 3 && i === 2)
    const width = wide ? w : Math.floor(w / 2),
      height = n === 1 || (n === 2 && !wide) ? h : Math.floor(h / 2)
    const x = wide ? 0 : (i % 2) * width,
      y = n === 2 ? (wide ? i * height : 0) : Math.floor(i / 2) * height

    const kill = s.mode === 'play' && p.dead > 0 && s.film?.kills[p.id]
    // Eliminated players in Roguelike have no respawn countdown.
    const remaining = p.out && kill ? 1.6 - (s.time - kill.hitAt) : p.dead
    const clip = remaining > 0 && remaining <= 1.43 && kill
    if (clip) {
      finalShot(s, clip, (1.43 - remaining) / 1.32, x, y, width, height)
      live = false
    } else {
      if (!live) sceneFrame(s, s)
      live = true
      perspective(s, s, i, x, y, width, height, false)
    }
    const el = views[i]
    if (s.theme === 'reef' && !el.dataset.reef) {
      el.dataset.reef = '1'
      el.querySelector('strong').style.borderRadius = '10px'
      el.querySelector('strong').style.boxShadow = '0px 2px 8px rgba(0, 0, 0, 0.35)'
      el.querySelector('.traits').style.borderRadius = '8px'
      el.querySelector('.abilities').style.borderRadius = '10px'
      el.querySelector('.abilities').style.backgroundColor = 'rgba(6, 22, 30, 0.74)'
      el.querySelector('.ammo').style.borderRadius = '10px'
      el.querySelector('.ammo').style.backgroundColor = 'rgba(6, 22, 30, 0.74)'
      el.querySelector('.trade').style.borderRadius = '10px'
      el.querySelector('.trade').style.backgroundColor = 'rgba(6, 22, 30, 0.82)'
      el.querySelector('small').style.textShadow = '0px 0px 3px #06161e, 0px 2px 5px #06161e'
      el.querySelector('.notice').style.textShadow = '0px 0px 3px #06161e, 0px 2px 5px #06161e'
    }
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' })

    const scan = el.querySelector('.scan')
    if (!clip && scanActive(s, p)) drawScan(scan, s, p, width, height)
    else scan.hidden = true
    el.classList.toggle('killcam', !!clip)
    crateHint(el.querySelector('.trade'), s, p, clip)
    const traits = el.querySelector('.traits')
    traits.hidden = !!(clip || p.dead || p.down || p.out || !p.mods?.length)
    if (!traits.hidden) {
      const label = p.mods.map(traitName).join(' · ')
      if (traits.textContent !== label) {
        traits.textContent = label
        traits.style.color = traitColor(p.mods)
      }
    }
    const abilities = el.querySelector('.abilities')
    abilities.hidden = !!(clip || p.dead || p.down || p.out)
    if (!abilities.hidden) {
      const hookKey = p.source === 'keys' ? 'R' : 'RB'
      const status = p.hook
        ? tr('HAKEN', 'GRAPPLE')
        : p.missUntil > s.time
          ? tr('KEIN HALT', 'NO ANCHOR')
          : p.slideUntil > s.time
            ? tr('RUTSCHEN', 'SLIDE')
            : p.boostedUntil > s.time
              ? 'BOOST'
              : p.launchedUntil > s.time
                ? tr('KATAPULT', 'JUMP PAD')
                : p.hookReady > s.time
                  ? Math.ceil(p.hookReady - s.time) + 's'
                  : tr('HAKEN', 'HOOK')
      const item = gadgets.find((o) => o.id === p.item)
      const label = underwater(s.activeArena) ? swimKeys(p.source) : '[' + hookKey + '] ' + status
      const side = item ? (p.source === 'keys' ? '[G] ' : '[RS] ') + word(item.name).toUpperCase() : ''
      if (abilities.dataset.label !== label + side) {
        abilities.dataset.label = label + side
        abilities.textContent = label
        if (item) {
          const row = document.createElement('b')
          row.style.color = item.color
          row.textContent = side
          abilities.append(row)
        }
      }
      abilities.classList.toggle('cooling', !underwater(s.activeArena) && !p.hook && p.hookReady > s.time)
    }
    const ammo = el.querySelector('.ammo')
    const magazine = !clip && !p.dead && !p.down && p.rounds > 0 && ammoTypes.find((a) => a.id === p.ammo)
    ammo.hidden = !magazine
    if (magazine) {
      ammo.style.color = magazine.color
      ammo.textContent = word(magazine.name).toUpperCase() + ' ×' + p.rounds
    }
    if (clip) {
      const killer = s.players[clip.index]
      el.style.setProperty('--remaining', (remaining / 1.43) * 100 + '%')
      el.children[0].firstElementChild.textContent =
        tr('KILLCAM · SICHT P', 'KILLCAM · VIEW P') + (killer.id + 1)
      el.children[1].style.opacity = 1
      el.children[2].textContent =
        'P' +
        (p.id + 1) +
        (p.out
          ? tr(' · Ausgeschieden', ' · Eliminated')
          : tr(' · Wiedereinstieg in ', ' · Respawn in ') +
            remaining.toFixed(1).replace('.', tr(',', '.')) +
            ' s')
      el.children[3].textContent = tr('WIEDERHOLUNG', 'REPLAY')
      el.classList.remove('dead')
      return
    }
    el.children[0].firstElementChild.textContent =
      'P' +
      (p.id + 1) +
      (p.source === 'bot' ? ' BOT' : s.net?.seat === p.id ? tr(' DU', ' YOU') : '') +
      '  ' +
      (s.horde
        ? 'W' + s.horde.wave + '/5  ' + p.hp + ' HP'
        : s.rogue
          ? p.lives + tr(' LEBEN', p.lives === 1 ? ' LIFE' : ' LIVES')
          : p.score + '/' + s.goal) +
      '  ' +
      (themeName(s.theme, p.weapon) ?? word(arsenal[p.weapon].name)).toUpperCase()
    el.children[1].style.opacity = p.cool > 0.1 ? 0.45 : 1
    el.children[2].textContent =
      (p.beamed
        ? tr('TRAKTORSTRAHL  ', 'TRACTOR BEAM  ')
        : s.time - p.lastStomp < 0.55
          ? tr('STAMPFER  ', 'STOMP  ')
          : p.wall
            ? 'WALLRUN  '
            : '') +
      bonuses
        .filter((b) => !b.charge && !b.rounds && p[b.id] > s.time)
        .map(
          (b) =>
            word(b.name) + ' ' + (p[b.id] === Infinity ? '' : Math.ceil(p[b.id] - s.time) + 's') + '\n',
        )
        .join('') +
      (p.immune > 0 ? tr('SCHUTZ ', 'PROTECTION ') + Math.ceil(p.immune) + 's  ' : '') +
      (s.visibility === 1 && (p.echoCharge || p.pulse)
        ? (p.pulse
            ? 'SCAN ' + p.pulse.toFixed(1) + 's'
            : 'ECHO ×1 ' + (p.source === 'keys' ? '[Q]' : '[LB]')) + '\n'
        : '') +
      (s.time < p.revealedUntil && s.visibility < 2
        ? tr('ENTTARNT', 'REVEALED')
        : s.visibility
          ? word(['', 'Unsichtbar', 'Sichtbar', 'Dauer-Echo'][s.visibility]).toUpperCase()
          : p.pulse > 5.6
            ? 'SCAN ' + (p.pulse - 5.6).toFixed(1) + 's'
            : p.pulse
              ? 'ECHO IN ' + Math.ceil(p.pulse) + 's'
              : 'ECHO ' + (p.source === 'keys' ? '[Q]' : '[LB]'))
    el.children[3].textContent = p.draw
      ? tr('BOGEN ', 'BOW ') + Math.round(p.draw * 100) + ' %'
      : p.dead
        ? 'P' + (p.killer + 1) + tr(' trifft dich', ' hit you')
        : s.time - p.hit < 0.9
          ? s.gunGame
            ? (themeName(s.theme, p.weapon) ?? word(arsenal[p.weapon].name)).toUpperCase()
            : tr(' +1 TREFFER', ' +1 HIT')
          : s.time - p.got < 1.1
            ? word(p.pickup)
            : word(plateHint(s, p))
    if (s.horde) {
      const o = s.horde
      el.children[2].textContent =
        (o.breakTime
          ? tr('NÄCHSTE WELLE ', 'NEXT WAVE ') + Math.ceil(o.breakTime) + 's'
          : 'ZOMBIES ' + o.remaining) +
        ' · ' +
        p.score +
        ' KILLS'
      if (p.down)
        el.children[3].textContent = tr('HILFE · ', 'REVIVING · ') + Math.floor(p.revive * 100) + ' %'
      else if (s.players.some((q) => q.down))
        el.children[3].textContent = tr('ZUM TEAM · RETTEN', 'REVIVE TEAMMATE')
    }
    if (s.rogue) {
      if (p.options)
        el.children[2].textContent = 'UPGRADE ' + Math.ceil(p.selectUntil - s.time) + 's\n' + offer(p)
      if (p.out) el.children[3].textContent = tr('AUSGESCHIEDEN', 'ELIMINATED')
    }
    el.classList.toggle('dead', !!p.dead || !!p.down)
    showImpact(el, p, s, renderer.domElement, x, y, width, height, p.struck ? '#ff526e' : color(p.id))
  })
}
