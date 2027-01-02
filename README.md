# Ghostshot

[Deutsche Anleitung](README.de.md)

A split-screen shooter for one to four players, locally and online. Read the other screens, follow projectile trails and use landmarks to find invisible opponents. Everyone sees the same viewpoints, even on different computers. A solo player can practice against a bot or take on the zombie horde alone.

**Photosensitivity warning** · Impact Frames add intense light effects, high-contrast hit frames and camera movement. They start enabled. Press **RB** in Settings to switch them off before playing.

## Play

Open [Ghostshot on GitHub Pages](https://bestora.github.io/ghostshot/) in its own tab with WebGL 2 enabled, preferably in Chrome or Edge. Use HTTPS or localhost for the Gamepad API. If the browser blocks audio, click inside the game once.

1. Connect Xbox controllers over USB or Bluetooth. Press **A** on each one to join.
2. Choose a mode with **X**. Use **Y** or **RB** for the next map and **LB** for the previous one.
3. While **Start Game** is selected, press left or right to cycle through 16 player styles, including 12 anime characters. Press **Menu ☰** to start.

The game uses English by default and switches to German for German browser locales. In **Settings → Language**, select **Auto**, **English** or **Deutsch**. The language applies to everyone on the same screen. The browser remembers the choice when local storage is available.

If a controller disconnects, the game pauses. Press **A** on a replacement controller to reclaim the missing slot and **Menu ☰** to resume.

Adjust **Master**, **Music** and **Effects** in Settings or Pause. On Xbox, select a slider with **↑ ↓** and adjust it with **← →**. On wider screens, the lobby also has a master slider next to the speaker. Each browser remembers its own levels when local storage is available.

## Play online with friends

1. The host connects the local controllers, leaves seats open for guests and selects **Online → Create room → Copy link**. Share the link privately. **Lobby** keeps the room open.
2. Each guest opens the link on their own device and presses **A** or clicks **Join**. Each guest device controls one player. Use **← →** to change your style. Look for **YOU** on your viewport.
3. Once the guests appear in the lobby, the host presses **Menu ☰**. The host chooses maps, modes, rules and rematches. Anyone can pause and the host resumes. New guests can join between rounds.
4. Keep the host tab in the foreground. If a guest disconnects, the game pauses and a bot takes over until the round ends. **Online → Close room** or closing the host tab ends the room.

Use [GitHub Pages](https://bestora.github.io/ghostshot/) for online play. Creating or joining a room connects to a public MQTT broker over WebSocket (EMQX, HiveMQ or Mosquitto). The invitation secret stays in the URL fragment after the `#`. Browsers encrypt data separately for each guest. Gameplay switches to direct WebRTC when available and continues over WebSocket otherwise. Direct connections may reveal your IP address to other players. Only play with people you trust. Public brokers can go offline or add latency. In case of an outage, create a new room and share the new invitation.

## Screenshots

| Four controllers in the lobby | Four-player split screen in Penny Palace |
|---|---|
| ![Yuzu, Astra, Pip and Coral in the lobby](docs/screenshots/lobby.png) | ![Four viewpoints around the claw machine and piano keys](docs/screenshots/penny-palace.png) |
| **Moon gravity over Neon City** | **The claw machine in Zombie co-op** |
| ![A floating astronaut and moon over Neon City](docs/screenshots/moon.png) | ![A pink axolotl above the pinball lane](docs/screenshots/claw.png) |
| **Bubble Bath** | **Cookie Factory** |
| ![Two giant ducks, the Pufferfish and the Plunger](docs/screenshots/bubble-bath.png) | ![A cookie chef and a croissant in running shoes](docs/screenshots/cookie-factory.png) |
| **Legendary trade in Zombie co-op** | **Grappling in Neon City** |
| ![A gold weapon crate offers a Plunger with three bonuses as two zombies approach](docs/screenshots/weapon-crate.png) | ![Grapple attached to a rooftop, with a Shockwave in the secondary slot](docs/screenshots/grapple.png) |

## Controls

| Action | Xbox | Solo keyboard and mouse |
|---|---|---|
| Move and aim | Left and right sticks | WASD and mouse or arrow keys |
| Fire | RT | Left click or F |
| Draw and release bow | Hold and release RT | Hold and release left click or F |
| Zoom with the Lance | LT | Left Shift |
| Jump | A | Space |
| Slide while moving | B | C |
| Grapple or release | RB | R |
| Use secondary ability | Click right stick (RS) | G |
| Echo scan | LB | Q |
| Trade at a weapon crate | X | X |
| Cycle standard weapons in Free-for-all or Zombie co-op | Y | E |
| Pick a Roguelike upgrade | D-pad ← ↑ → | 1, 2, 3 |
| Activate a portal | X | X |
| Pause | Menu ☰ | P |
| Navigate, select and return | D-pad or left stick, A and B | Click |
| Scroll through help | Right stick | Mouse wheel |
| Replay the winning hit and routes | X on results | Click Replay |

With **Start Game** selected, move up to the player slots and up again for Settings. Select an empty slot with **A** to add a bot, or select a bot to remove it. **B** releases your own slot. Move down from Start Game to the mode and map buttons or down twice for help. In Settings, move vertically between options and horizontally to change values.

## Modes

- **Gun Game** advances one stage per kill. Everyone gets the same 15 stages drawn from 20 weapons. The round starts with Rocket and ends with Pulsar and Blade. In **Settings → Gun Game → Classic**, the fixed order is Rocket, Swarm, Comet, Vortex, Prism, Pinball, Double Helix, Discus, Lance, Fan Shot, Grenade, Saw, Bow, Pulsar and Blade. The last kill requires melee. The blade wielder becomes visible for half a second at random intervals of three to seven seconds.
- **Free-for-all** lets you switch weapons at will. Set the winning score in Settings.
- **Roguelike** gives each player three lives and a random weapon. Both players get new weapons after a kill. Choose one of three upgrades at the start and after each kill. The middle option is selected after six seconds. Last survivor wins.
- **Zombie co-op** gives your team five waves, three health points each and a final boss. Friendly fire is disabled. Stay within 2.2 metres of a downed teammate for 1.25 seconds to revive them with two health points. Standing players recover one point between waves.

## Weapon crates

Two weapon crates appear on open streets at the start. More arrive every 3–6 seconds until four are out. Unused crates disappear after 24–34 seconds. Walk up to see the weapon, rarity and exact bonuses, then press **X** to trade. Your previous weapon and its bonuses stay in the crate for 15 seconds for another player.

| New drop | Chance | Distinct bonuses |
|---|---|---|
| Blue · Rare | 56% | 1 |
| Purple · Epic | 32% | 2 |
| Gold · Legendary | 12% | 3 |

Bonuses can raise fire rate by 25%, movement speed by 20%, jump speed by 15% or projectile speed by 40%. The other two add one ricochet or cut grapple cooldown by 40%. Ammo and secondary abilities stay with the player.

- **Zombie co-op and Free-for-all** let you press **Y** to go back to cycling standard weapons. This discards the equipped bonuses.
- **Roguelike** keeps the next automatic weapon change. Trading leaves your permanent upgrades alone.
- **Gun Game** gives bonuses for the current stage only. Crates preserve the shared weapon order and blade finish.

Switch **Weapon crates** off in Settings or while paused to remove crates and their bonuses.

## Weapons and special ammo

Pufferfish swells as it flies. Popcorn bursts into eight kernels after six metres or on hitting a wall. Leapfrog skips along the floor. Ice Cream fires three scoops in succession, so sweep your aim as you fire. Plunger sticks to a wall and detonates a second later.

Eight ammo boxes spawn around the arena. A new box replaces your current ammo. The counter shows how many trigger pulls are left before unlimited regular ammo takes over. Special ammo can be switched off in Settings or while paused.

| Ammo | Shots | Effect |
|---|---|---|
| Nitro | 6 | Projectiles travel 60% faster |
| Rubber | 5 | Adds two bounces |
| Twin | 4 | Fires a second copy of the volley |
| Blast | 3 | Adds an explosion or expands an existing blast |

## Secondary abilities

Collect a golden hexagon and press **RS** to use it once. Six spawn around each arena. You can hold one at a time without replacing your weapon or using special ammo. Toggle them in Settings or while paused.

- **Grenade** flies in an arc and explodes on impact. Secondary kills do not advance Gun Game.
- **Shockwave** throws nearby rivals back within seven metres. Cover blocks it. In co-op it stuns zombies instead.
- **Decoy** leaves a copy of your character for five seconds to mislead opponents and attract zombies.

## Visibility, power-ups and impact

Press **X** while paused to change visibility. Echo outlines show the player number and distance through walls anywhere on the map. Arrows point toward players outside the camera view. Walls still stop projectiles.

| Visibility | What you see |
|---|---|
| Echo | Shots briefly expose the shooter. LB scans for 1.4 seconds and briefly exposes you. The scan is ready again seven seconds after activation. |
| Invisible | Shots keep you hidden. Collect a purple eye to store one LB scan. Only your viewport shows the outlines for 1.4 seconds. |
| Visible | Players are visible in direct line of sight. |
| Always-on Echo | Live outlines stay on for everyone, even through walls. |

Green boosts movement speed. Yellow raises fire rate and doubles projectile speed for shots fired during the eight-second boost. Blue blocks one hit within 14 seconds. Pickups return after 17 seconds. Respawn protection lasts three seconds or until you attack.

In the pause menu, **Y** cycles projectile speed from 50% to 150%. The Saw fires every 0.52 seconds with RT held and returns after 14 metres or on hitting a wall. It can hit on either leg. The Prism splits into five shards, the Discus bounces three times, and Pinball accelerates with each of up to six bounces.

Press **RB** in Settings or while paused to toggle Impact Frames. The first shot in a burst kicks the camera and weapon. A hit briefly freezes the attacker's and target's views in contrasting colours. Compatible controllers give short vibration feedback.

## Arenas

All 17 arenas have distinct layouts in a 52 × 52 footprint. Each has at least two tunnels, elevated routes and four moving platforms. Jump diagonally toward a wall and keep moving along it to wall-run. Jump again to push off.

Run over a gold ring to jump automatically. On landing, step off and back on or press **A** to launch again. The green arrows on four boost strips per map show the direction of travel. Tap **B** while moving to slide under shots, then **A** to jump with the remaining speed.

Aim at a surface within 26 metres and tap **RB** to grapple. Release with **RB** or jump off with **A**. A successful grapple has a 3.2-second cooldown. Missing leaves the hook ready.

Portal arenas also have three jump pads. Press **X** on a portal to travel to the matching ring. Portals take three seconds to recharge.

| Arena | Route | Ring |
|---|---|---|
| Neon City | Follow the high roads over METRO and FLUX | Launch pad |
| Cyberdocks | Ride the conveyor route over the piers toward the crane | Portal |
| Dust Valley | Run along the rail trestle over two mines and turn onto the saloon balcony | Launch pad |
| Toy Box | Lap the slot car track or take a shortcut across the ruler | Portal |
| Coast 1944 | Weave between sandbags or cross the signal bridge between bunkers | Launch pad |
| Rainbow | Follow the S-bend or jump up to the shortcut across it | Launch pad |
| Cow Level | Cross the pastures and jump between the two catwalks | Portal |
| Enchanted Forest | Climb eight floating books around the tree to reach 8.7 metres | Launch pad |
| Volcanic Fortress | Circle the forge on the parapet or duck through the vaults | Launch pad |
| Galaxy | Sprint across the runway or take the freight route toward the hangar | Launch pad |
| Superheroes | Drop from the viaduct to the boulevard and explore three subway tunnels | Portal |
| Cherry Blossom Valley | Cross the torii gates to the rock garden or wade through the river | Portal |
| Space Snacks | Loop round the drive-throughs or use the express chute overhead | Portal |
| Bubble Bath | Follow the tub rim or climb the soap bars to the shower rail | Portal |
| Cookie Factory | Race through three ovens or take the wafer steps to the icing station | Launch pad |
| Penny Palace | Hop up five piano keys to the claw gantry over the pinball lane | Launch pad |
| Sunken Reef | Swim through the grottoes or over the stone arch with its luminous pearl | Bubble vent |

**Sunken Reef** is arena 17. Press LB once from Neon City to reach it. Swim where you look and coast when you release the controls. Hold Space or A to ascend, C or B to dive. Use currents and bubble vents to move around the reef. The underwater scenario replaces random events for the entire round. Switching maps restores normal movement.

Shots and collisions can send balls, tables, chairs and parasols flying.

## Scenarios

Open **Settings → Scenarios** or the same menu while paused. Pick **Up next** to queue an event or let the game draw every enabled scenario once before repeating. **LT** toggles aliens and **RT** toggles dinosaurs here.

The first event starts after 6–10 seconds. A three-second countdown announces each event. Only one runs at a time. **Break** sets the gap between them to 4–7, 7–14 (default) or 18–30 seconds.

- **Moon gravity** opens your first match. For 14 seconds, gravity drops to 30%. Steer in the air and watch loose objects drift back down.
- **Duck parade**, **Aliens** and **Dinosaurs** send ducks across the streets, pull players into tractor beams or send a shock wave across the ground.
- **Black ice**, **Crosswind**, **Jelly traps** and **Sugar rush** affect braking, push you sideways, slow you in puddles or speed everyone up.
- **Geysers** lift you on water jets. **Vacuum squid** pulls you toward a moving point. **Time bubble** slows projectiles. **Jackpot** deals everyone the same special ammo if enabled.

## Recaps

The letterboxed killcam shows the shooter's perspective during respawn, with active players revealed and cover intact. Other players keep playing.

Results lock for three seconds. After the winning hit, a ten-second camera orbit replays the routes. The most recent segment covers earlier ones at crossings. Respawns and portals break the trails. **X** replays the recap, **A** confirms and **B** returns to the lobby.

The current tab keeps route samples and short simulation snapshots in memory. Starting a new match or returning to the lobby clears them.

## Development

Use Node.js 22.19 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Run `npm run build` to publish a new build to `dist/` and create an offline `Ghostshot.html` with embedded audio and fonts. Use `npm start` to serve an existing build.

### GitHub Pages

On every push to `main`, [the Pages workflow](.github/workflows/pages.yml) builds the game and publishes only the contents of `dist/`. For a fork, select **GitHub Actions** under **Settings → Pages → Source**. You can also deploy `main` manually from **Actions → Deploy Ghostshot to GitHub Pages → Run workflow**.

### Live updates

The web version checks `release.json` every 4.5 seconds. The host in `boot.js` retains players, input, positions and scores as it swaps modules and styles. Changes to the host itself require reopening the page. A manual reload ends the local session. The standalone HTML never checks for updates.

Run `npm test` to build into `staging/` and run Playwright on port 3100. Install Chromium with `npx playwright install chromium` if needed. The tests simulate Xbox controllers through the browser API and leave the live build alone.

### Network tests

The automated multiplayer tests use a local MQTT broker. Set `VITE_GHOSTSHOT_MQTT=wss://example.org/mqtt npm run build` to configure a custom MQTT endpoint. It must support anonymous WebSocket clients and allow publishing and subscribing under `ghostshot/v1/`. Use the same hosted build on all devices for a private broker.

## Assets

Three.js renders the arenas. The modules in `src/` generate scenery, player art and weapon models. Nightshift, the fourteen theme tracks and the sound effects were created for Ghostshot. Fontsource supplies local copies of Press Start 2P and Space Grotesk.
