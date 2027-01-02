import west from './west.js'
import toys from './toys.js'
import fort from './fort.js'
import rainbow from './rainbow.js'
import cow from './cow.js'
import fantasy from './fantasy.js'
import ring from './ring.js'
import galaxy from './galaxy.js'
import heroes from './heroes.js'
import samurai from './samurai.js'
import space from './space.js'
import bath from './bath.js'
import bakery from './bakery.js'
import arcade from './arcade.js'
import reef from './reef.js'

// Keep the lobby order stable. Existing sessions with activeArena 0 or 1 still
// use their original district for collision and replay until the next round.
export const plans = {
  west,
  toys,
  fort,
  rainbow,
  cow,
  fantasy,
  ring,
  galaxy,
  heroes,
  samurai,
  space,
  bath,
  bakery,
  arcade,
  reef,
}
export const layouts = [null, null, ...Object.values(plans)]
export const underwater = (arena) => !!layouts[arena]?.swim
