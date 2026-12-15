import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, jump, path, start, worlds, BOOST, EDGE, FALL_SECONDS } from '../src/course.js'

test('all courses have distinct routes, art and layouts', () => {
  for (const key of ['name', 'id', 'layout', 'road'])
    assert.equal(new Set(worlds.map((w) => String(w[key]))).size, 12)
})
for (const w of worlds) {
  test(w.name + ' is finishable with all pickups', () => {
    const g = start(w)
    const targets = g.items.filter((i) => ['star', 'pet'].includes(i.type))
    assert.equal(targets.length, 29)
    const hits = new Set()
    while (!g.done && g.time < 60) {
      const next = targets.find((i) => !i.taken)
      g.target = next?.x ?? 0
      advance(g, 1 / 60, (item) => {
        if (item.type === 'land') return
        assert(!hits.has(item))
        hits.add(item)
      })
      assert(Number.isFinite(path(w, g.s).x))
      assert(Math.abs(g.x) <= 3.75 && g.h >= 0)
    }
    assert(g.done && g.time > 20)
    assert.deepEqual([g.stars, g.pets], [24, 5])
    assert(hits.size > 29)
  })
}
test('extra midair taps cannot fly', () => {
  const g = start(worlds[0])
  g.target = -3.65
  jump(g)
  for (let i = 0; i < 30; i++) {
    jump(g)
    advance(g, 1 / 60, () => {})
  }
  assert(g.h > 1 && g.h < 2)
  assert(g.x >= -3.74 && g.x < -3)
  for (let i = 0; i < 90; i++) advance(g, 1 / 60, () => {})
  assert.equal(g.h, 0)
})
test('each course is at least 50% longer and normal rolling is 15% faster', () => {
  const previous = [308, 322, 336, 350, 336, 350, 364, 364, 364, 378, 378, 392]
  for (const w of worlds) {
    assert(w.length >= previous[w.id] * 1.5)
    assert.equal(w.speed, (8.4 + w.id * 0.25) * 1.15)
    const zones = start(w).items.filter((item) => item.type === 'f')
    assert(zones.length >= 3)
    assert.equal(new Set(zones.map((z) => z.x)).size, 3)
    assert(zones.every((z) => Math.abs(z.x) + BOOST.halfWidth < EDGE))
  }
})
test('aiming at a boost works, missing it does not, and the burst wears off', () => {
  for (const lane of [-1, 0, 1]) {
    for (const aim of [true, false]) {
      const g = start(worlds[0])
      const zone = g.items.find((i) => i.type === 'f' && Math.sign(i.x) === lane)
      g.items = [zone]
      g.x = g.target = aim ? zone.x : lane > 0 ? -3 : 3
      g.s = zone.s - BOOST.halfLength
      const step = () => advance(g, 1 / 90, () => {})
      step()
      const a = g.s
      for (let i = 0; i < 90; i++) step()
      assert(Math.abs(g.s - a - g.world.speed * (aim ? BOOST.multiplier : 1)) < 0.01)
      for (let i = 0; i < 150; i++) step()
      assert.equal(g.boost, 0)
    }
  }
})
test('either edge drops the ball, cancels the boost and prevents scoring or finishing', () => {
  for (const sign of [-1, 1]) {
    const g = start(worlds[3])
    g.x = sign * (EDGE - 0.03)
    g.target = sign * 9
    g.boost = 1
    g.s = g.world.length - 0.1
    let falls = 0
    for (let i = 0; i < 120; i++) {
      advance(g, 1 / 90, (e) => {
        if (e.type === 'fall') falls++
      })
      jump(g)
    }
    assert.equal(falls, 1)
    assert(g.fall >= FALL_SECONDS && g.h < -5)
    assert(!g.done && !g.boost && !g.stars && !g.pets)
  }
})
test('airborne steering allows a last-second recovery', () => {
  const g = start(worlds[0])
  g.x = EDGE - 0.3
  g.target = EDGE + 1
  jump(g)
  for (let i = 0; i < 25; i++) advance(g, 1 / 90, () => {})
  assert(g.x > EDGE && !g.fall)
  g.target = 0
  for (let i = 0; i < 90; i++) advance(g, 1 / 90, () => {})
  assert(!g.fall && g.h === 0)
})
test('paint, bounce pads, boosters, bumpers and bricks all trigger', () => {
  for (const type of ['p', 'j', 'f', 'o', 'b']) {
    const g = start(worlds[1])
    const item = g.items.find((i) => i.type === type)
    g.s = item.s
    g.x = g.target = item.x
    advance(g, 0.01, () => {})
    assert(item.taken)
    if (type === 'p') assert.equal(g.color, item.color)
    if (type === 'j' || type === 'o') assert(g.vy > 0)
    if (type === 'f') assert(g.boost > 0)
  }
})
