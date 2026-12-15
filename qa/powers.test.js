import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, jump, start, worlds, POWERS, POWER_SECONDS, EDGE } from '../src/course.js'

const tick = (g, count = 1, hit = () => {}) => {
  for (let n = 0; n < count; n++) advance(g, 1 / 90, hit)
}
function collect(form) {
  const g = start(worlds[0])
  const box = g.items.find((i) => i.form === form)
  g.items = [box]
  g.s = box.s
  tick(g)
  assert(box.taken)
  assert.equal(g.power, form)
  assert.equal(g.powerLeft, POWER_SECONDS)
  return g
}
test('all twelve tracks feature every form and every box is reachable', () => {
  for (const w of worlds) {
    const g = start(w)
    const boxes = g.items.filter((i) => i.type === 'power')
    assert.deepEqual(boxes.map((i) => i.form).sort(), Object.keys(POWERS).sort())
    while (!g.done && g.time < 90) {
      g.target = boxes.find((i) => i.s > g.s)?.x ?? 0
      tick(g)
    }
    assert(g.done && boxes.every((i) => i.taken), w.name)
  }
})
test('each power is temporary and leaves paint and the rest of the run intact', () => {
  for (const form of Object.keys(POWERS)) {
    const g = collect(form)
    g.color = 0xaa55ff
    tick(g, POWER_SECONDS * 90 - 1)
    assert.equal(g.power, form)
    tick(g, 2)
    assert.equal(g.power, null)
    assert.equal(g.powerLeft, 0)
    assert.equal(g.color, 0xaa55ff)
  }
})
test('kitty collects distant stars and giant clears a full row', () => {
  for (const form of ['kitty', 'giant']) {
    const g = collect(form)
    g.items = [
      { type: 'star', x: 3.1, s: g.s },
      ...[-2.4, -1.2, 0, 1.2, 2.4].map((x) => ({ x, s: g.s, type: 'b' })),
    ]
    tick(g)
    assert.equal(g.stars, form === 'kitty' ? 1 : 0)
    assert.equal(g.items.filter((i) => i.type === 'b' && i.taken).length, form === 'giant' ? 5 : 3)
  }
})
test('tiny gets a higher jump and dragon glides gently back down', () => {
  const tiny = collect('tiny'),
    dragon = collect('dragon'),
    normal = start(worlds[0])
  jump(normal)
  tick(tiny, 34)
  tick(dragon, 34)
  tick(normal, 34)
  assert(tiny.h > normal.h * 1.4)
  tick(dragon, 41)
  tick(normal, 41)
  assert(dragon.h > normal.h + 0.5)
  assert(dragon.vy >= -2.2)
})
test('missing a box keeps the usual ball and falling resets the transformation', () => {
  const g = start(worlds[0])
  g.s = g.items.find((i) => i.type === 'power').s
  g.x = g.target = 4
  tick(g)
  assert.equal(g.power, null)
  for (const form of Object.keys(POWERS)) {
    const active = collect(form)
    active.x = active.target = EDGE + 1
    tick(active, 160)
    assert(active.fall > 0)
    assert.equal(active.power, null)
    assert.equal(active.powerLeft, 0)
  }
})
