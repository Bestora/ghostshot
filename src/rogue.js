import { word } from './language.js'
const perks = [
  ['Tempo', (p) => (p.haste = (p.haste || 0) + 0.1)],
  ['Feuerrate', (p) => (p.tempo = (p.tempo || 0) + 0.13)],
  ['Hochsprung', (p) => (p.spring = (p.spring || 0) + 0.1)],
  ['Schild', (p) => (p.shield = Infinity)],
  [
    'Power',
    (p) => {
      p.haste = (p.haste || 0) + 0.06
      p.tempo = (p.tempo || 0) + 0.07
    },
  ],
]
function draft(s, p) {
  const pool = perks.map((v, i) => i)
  p.options = Array.from({ length: 3 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  p.selectUntil = s.time + 6
}
const loadout = [0, 1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]
function equip(p) {
  const items = loadout.filter((id) => id !== p.weapon)
  p.mods = []
  p.weapon = items[Math.floor(Math.random() * items.length)]
  p.draw = 0
  p.cool = 0.3
}
export function startRogue(s) {
  s.goal = 3
  for (const p of s.players) {
    p.lives = 3
    equip(p)
    draft(s, p)
  }
}
export function pick(s, p, input) {
  if (!p.options) return
  const chosen = input.choice || (p.source === 'bot' || s.time >= p.selectUntil ? 2 : 0)
  if (!chosen) return
  const [title, apply] = perks[p.options[chosen - 1]]
  apply(p)
  p.options = null
  p.got = s.time
  p.pickup = title.toUpperCase()
}
export function eliminate(s, p, target) {
  p.score++
  target.lives--
  target.options = null
  if (target.lives === 0) {
    target.out = true
    target.dead = Infinity
    const survivors = s.players.filter((o) => !o.out)
    if (survivors.length <= 1) {
      s.winner = survivors[0]?.id ?? p.id
      s.mode = 'end'
      return
    }
  }
  if (!p.out) {
    equip(p)
    draft(s, p)
  }
  if (!target.out) equip(target)
}
export function offer(p) {
  const labels = p.source === 'keys' ? ['1', '2', '3'] : ['←', '↑', '→']
  return p.options.map((id, i) => labels[i] + ' ' + word(perks[id][0])).join('   ')
}
