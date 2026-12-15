import { worlds, STARS, PETS } from './course.js'

// Only a finish creates a record, even for a run with zero collectibles.
// Older saves could have gaps and a "next" pointer to any world.
export function completedCount(records) {
  const firstMissing = worlds.findIndex(({ id }) => !records[id])
  return firstMissing === -1 ? worlds.length : firstMissing
}

export function canPlay(records, id) {
  return Number.isInteger(id) && id >= 0 && id < worlds.length && id <= completedCount(records)
}

export function continueAt(records) {
  return completedCount(records) % worlds.length
}

function best(records, id, { stars, pets }) {
  const old = records[id]
  records[id] = { stars: Math.max(old?.stars ?? 0, stars), pets: Math.max(old?.pets ?? 0, pets) }
}

// Keep finishes and best scores from other open tabs when saving.
export function mergeRecords(records, incoming) {
  for (const { id } of worlds) {
    const score = incoming?.[id]
    if (
      !score ||
      !Number.isInteger(score.stars) ||
      score.stars < 0 ||
      score.stars > STARS ||
      !Number.isInteger(score.pets) ||
      score.pets < 0 ||
      score.pets > PETS
    )
      continue
    best(records, id, score)
  }
}

export function recordFinish(records, game) {
  const { id } = game.world
  if (!game.done || game.fall || !canPlay(records, id)) return null
  const next = id + 1
  const unlocked = next < worlds.length && !canPlay(records, next)
  best(records, id, game)
  return unlocked ? worlds[next] : null
}
