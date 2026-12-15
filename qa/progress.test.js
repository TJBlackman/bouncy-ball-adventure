import { test } from 'node:test'
import assert from 'node:assert/strict'
import { worlds, start } from '../src/course.js'
import { canPlay, completedCount, continueAt, mergeRecords, recordFinish } from '../src/progress.js'

const win = (id) => ({ ...start(worlds[id]), done: true })
test('each finish unlocks exactly the following world, even with no pickups', () => {
  const records = {}
  for (const w of worlds) {
    assert.equal(continueAt(records), w.id)
    for (const other of worlds) assert.equal(canPlay(records, other.id), other.id <= w.id)
    assert.equal(recordFinish(records, win(w.id)), worlds[w.id + 1] ?? null)
  }
  assert.equal(completedCount(records), 12)
  assert.equal(continueAt(records), 0)
  for (const w of worlds) assert(canPlay(records, w.id))
  for (const invalid of [12, -1, 1.5, NaN, '1']) assert(!canPlay(records, invalid))
})
test('starting, falling, and trying to finish a locked world never grant progress', () => {
  const records = {}
  for (const game of [start(worlds[0]), { ...win(0), fall: 1 }, win(5)]) {
    assert.equal(recordFinish(records, game), null)
  }
  assert.deepEqual(records, {})
})
test('world 7 stays locked through world 5, unlocks after world 6, and survives replay and reload', () => {
  const records = {}
  for (let i = 0; i < 5; i++) recordFinish(records, win(i))
  assert(!canPlay(records, 6))
  assert.equal(recordFinish(records, { ...win(5), stars: 21 }), worlds[6])
  const loaded = JSON.parse(JSON.stringify(records))
  assert.equal(recordFinish(loaded, win(0)), null)
  assert.equal(recordFinish(loaded, { ...win(5), pets: 4 }), null)
  assert.deepEqual(loaded[5], { stars: 21, pets: 4 })
  assert.equal(continueAt(loaded), 6)
  assert(canPlay(loaded, 6) && !canPlay(loaded, 7))
})
test('older out-of-order records keep their scores without bypassing earlier worlds', () => {
  const records = {}
  mergeRecords(records, {
    0: { stars: 3, pets: 1 },
    2: { stars: 15, pets: 3 },
    1: {},
    7: { stars: 25, pets: 2 },
  })
  assert.equal(continueAt(records), 1)
  assert(!canPlay(records, 2))
  assert(!canPlay(records, 3))
  recordFinish(records, win(1))
  assert.equal(continueAt(records), 3)
  assert.deepEqual(records[2], { stars: 15, pets: 3 })
})
test('a stale tab merges newly earned unlocks and independent best scores', () => {
  const records = { 0: { stars: 4, pets: 2 } }
  mergeRecords(records, { 0: { stars: 8, pets: 1 }, 1: { stars: 0, pets: 0 } })
  assert.deepEqual(records[0], { stars: 8, pets: 2 })
  assert(canPlay(records, 2))
})
