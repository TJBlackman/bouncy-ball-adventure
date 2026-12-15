// One beat is 14 meters. Lowercase letters place a star trail, capitals a friend.
// b = bricks, p = paint, j = spring, t = tunnel, f = boost, o = bumper.
const data = [
  [
    'Sky Islands',
    0x36b9f2,
    0x01ffff,
    0xff9024,
    0xbdeaff,
    6,
    24,
    1.6,
    'c f b l L p t c C j b r b j C c p f l L j t b p l L j b t f r b j',
  ],
  [
    'Magic Forest',
    0x29b892,
    0xbaff57,
    0xffbb36,
    0xbdfce1,
    9,
    20,
    2.5,
    'l p f r R b t r j R t c o f p L l j b p l o c b t r R f o b C p f b t',
  ],
  [
    'Crystal Cave',
    0x5954bd,
    0x80ffff,
    0xd273ff,
    0x6255a8,
    7,
    17,
    3.4,
    'r t b l L f t f c t C b p c b j R t r f r R b t f o b l L t j b o l t b j',
  ],
  [
    'Neon City',
    0x4050ac,
    0x21ffff,
    0xff42a7,
    0xfc9dd7,
    10,
    21,
    1.2,
    'c f o b r R t p b f c C t l p j L b f r o l L f b o p b c C t f b r p b t j',
  ],
  [
    'Candy Hills',
    0xfa85b3,
    0xfff2a8,
    0x74ffff,
    0xffdeed,
    6,
    16,
    4.0,
    'l j p c C f r j R b f p c p L j b l f t j r C p b p r R b j p b f l j p b',
  ],
  [
    'Splash Bay',
    0x1cc4d7,
    0xfffa86,
    0xff7252,
    0xaff9ff,
    11,
    24,
    4.6,
    'r f j l L o p j f r R j o c b t C f j r l b p j t p o b l L f j b c C f b j',
  ],
  [
    'Aurora Peaks',
    0x6e9ee3,
    0x7bffed,
    0xeea5ff,
    0x80bdef,
    9,
    18,
    3.7,
    'l t f c C b j o t l L f b r j t R b l p f o r j R b o t c C j f o b p c b t f j',
  ],
  [
    'Sunset Canyon',
    0xf59c57,
    0xffef62,
    0x15dded,
    0xffcb97,
    12,
    25,
    4.8,
    'c b f r R b j l b r j R t p o j L f t b r c p b f b o f j l L p b b l L f o b j',
  ],
  [
    'Coral Reef',
    0x218bba,
    0x56ffff,
    0xff9484,
    0x3599c6,
    8,
    18,
    3.0,
    'r p o l L j t f c C t f p r b j C p o c f o l j b L t b l L j p o f t r f p j b',
  ],
  [
    'Blossom Sky',
    0xd673ad,
    0xffedbf,
    0x93faff,
    0xffc2eb,
    12,
    23,
    3.6,
    'l j t r R o f p l f t L o l L j o t b c b p c p j C f b f r R j t f o b r t o p b j',
  ],
  [
    'Lava Rush',
    0x744679,
    0xff7024,
    0xffdb45,
    0xbc5161,
    9,
    17,
    3.1,
    'r b f l L o j b j r f b R r p f R t j b l o o l L t b f o b c C f j t b p c t j b b',
  ],
  [
    'Star Orbit',
    0x4f51b5,
    0x73f9ff,
    0xff72dc,
    0x372987,
    13,
    25,
    4.5,
    'c f j r R b t j l t c C j b f o p L b j t r o f r R p t j b p l L j p f t b l j t b f o',
  ],
]
export const STARS = 24,
  PETS = 5
export const POWER_SECONDS = 6
export const POWERS = {
  kitty: { name: 'Magnet Kitty', color: 0xff77b4, scale: 1.07 },
  giant: { name: 'Mega Smash', color: 0xff9b26, scale: 1.74 },
  tiny: { name: 'Tiny Bounce', color: 0x63ebff, scale: 0.46 },
  dragon: { name: 'Dragon Glide', color: 0x66ff9c, scale: 1.12 },
}
export const EDGE = 5.38
export const BOOST = { halfWidth: 2.1, halfLength: 4, seconds: 2.4, multiplier: 2.4 }
export const FALL_SECONDS = 1.15
export const worlds = data.map(([name, road, light, trim, fog, curve, wave, hill, layout], id) => ({
  id,
  name,
  road,
  light,
  trim,
  fog,
  curve,
  wave,
  hill,
  layout: layout.split(' '),
  speed: (8.4 + id * 0.25) * 1.15,
  gravity: id === 11 ? 10 : id === 8 ? 14 : 23,
  length: 14 * (layout.split(' ').length + 2),
}))
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
export function path(w, s) {
  const a = s / w.wave,
    phase = w.id * 1.73
  return {
    x: w.curve * (Math.sin(a + phase) + 0.32 * Math.sin(a * 1.52)),
    y: w.hill * (Math.sin(a * 1.23 + phase) + 0.35 * Math.cos(a * 2.2)),
    z: -s,
  }
}
export function itemsFor(world) {
  const items = []
  let zones = 0,
    pets = 0,
    paint = world.id
  const lanes = { l: -2.65, c: 0, r: 2.65 }
  world.layout.forEach((code, i) => {
    const s = 19 + i * 14,
      lane = lanes[code.toLowerCase()]
    const side = (i + world.id) % 2 ? 1 : -1
    if (lane !== undefined) {
      if (code === code.toUpperCase()) items.push({ type: 'pet', s, x: lane, style: (pets++ + world.id) % 3 })
      else for (let n = -1; n <= 1; n++) items.push({ type: 'star', s: s + n * 4, x: lane + n * 0.44 * side })
    } else if (code === 'p')
      items.push({
        type: code,
        s,
        x: side * 1.35,
        color: [0xff3e8a, 0x19eedc, 0x9b58ff, 0x80e637, 0xff7714][paint++ % 5],
      })
    else if (code === 'b') for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) items.push({ type: code, s, x })
    else if (code === 'f') {
      const offsets = [0, -2.15, 2.15]
      items.push({ type: code, s, x: offsets[zones++ % 3] * (world.id % 2 ? -1 : 1) })
    } else items.push({ type: code, s, x: code === 'o' ? side * 1.5 : 0 })
  })
  // Place four mystery boxes between beats, in a different order across worlds.
  const forms = Object.keys(POWERS)
  for (const [i, portion] of [0.1, 0.31, 0.54, 0.78].entries()) {
    const s = 12 + 14 * Math.round((world.length * portion - 12) / 14)
    const form = forms[(i + world.id) % forms.length]
    const x = [0, 1.25, -1.25, 0][i] * (world.id % 2 ? -1 : 1)
    items.push({ type: 'power', s, x, form, color: POWERS[form].color })
  }
  return items.sort((a, b) => a.s - b.s)
}
export function start(world) {
  return {
    world,
    s: 0,
    x: 0,
    target: 0,
    h: 0,
    vy: 0,
    boost: 0,
    power: null,
    powerLeft: 0,
    stars: 0,
    pets: 0,
    color: 0xff7510,
    time: 0,
    done: false,
    fall: 0,
    items: itemsFor(world),
  }
}
export function jump(game) {
  if (!game.fall && game.h < 0.04 && game.vy <= 0)
    game.vy = (game.world.gravity < 20 ? 6 : 8.7) * (game.power === 'tiny' ? 1.32 : 1)
}
export function advance(game, dt, hit) {
  if (game.done) return
  const w = game.world
  game.time += dt
  if (game.fall) {
    game.fall += dt
    game.x += Math.sign(game.x) * dt * 2.8
    game.vy -= dt * 23
    game.h += dt * game.vy
    return
  }
  if (game.power) {
    game.powerLeft = Math.max(0, game.powerLeft - dt)
    if (!game.powerLeft) game.power = null
  }
  game.boost = Math.max(0, game.boost - dt)
  game.s += dt * w.speed * (1 + Math.min(1, game.boost / 0.55) * (BOOST.multiplier - 1))
  game.target = clamp(game.target, -EDGE - 1, EDGE + 1)
  game.x += (game.target - game.x) * (1 - Math.exp(-dt * (w.id === 6 ? 6 : 12)))
  game.vy -= dt * w.gravity
  if (game.power === 'dragon') game.vy = Math.max(-2.2, game.vy)
  game.h += dt * game.vy
  // A jump can carry the ball back onto the road before it lands.
  if (game.h <= 0 && Math.abs(game.x) > EDGE) {
    game.fall = dt
    game.boost = 0
    game.power = null
    game.powerLeft = 0
    game.vy = Math.max(-3, game.vy)
    hit({ type: 'fall', s: game.s, x: game.x })
    return
  }
  if (game.h <= 0) {
    if (game.vy < -5) hit({ type: 'land', x: game.x, s: game.s })
    game.vy = Math.max(0, -game.vy * 0.21)
    if (game.vy < 1) game.vy = 0
    game.h = 0
  }
  for (const item of game.items) {
    if (
      item.taken ||
      item.type === 't' ||
      Math.abs(item.s - game.s) > (item.type === 'f' ? BOOST.halfLength : 1.05)
    )
      continue
    const dx = item.x - game.x
    const giant = game.power === 'giant'
    const radius = {
      power: 1.85,
      star: game.power === 'kitty' ? Infinity : giant ? 2.1 : 1.45,
      pet: giant ? 2.5 : 1.9,
      b: giant ? Infinity : 1.3,
      o: 1.65,
      p: 2.38,
      j: 4.8,
      f: BOOST.halfWidth,
    }[item.type]
    if (Math.abs(dx) > radius) continue
    // Star and rescue pickups extend upward so a well timed jump still counts.
    if (!['star', 'pet', 'power'].includes(item.type) && game.h > (item.type === 'b' ? 1.15 : 0.75)) continue
    item.taken = true
    switch (item.type) {
      case 'power':
        game.power = item.form
        game.powerLeft = POWER_SECONDS
        if (item.form === 'dragon' || item.form === 'tiny') jump(game)
        break
      case 'j':
        game.vy = w.gravity < 20 ? 8 : 11.7
        break
      case 'f':
        game.boost = BOOST.seconds
        break
      case 'star':
        game.stars++
        break
      case 'pet':
        game.pets++
        break
      case 'p':
        game.color = item.color
        break
      case 'o':
        game.target = clamp(game.x + (dx > 0 ? -3 : 3), -3.7, 3.7)
        jump(game)
        break
    }
    hit(item)
  }
  if (game.s >= w.length) game.done = true
}
