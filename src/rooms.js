import { residences } from './residences.js'
// Coordinates in campus metres. A building can expose multiple independent entrances.
export const entrances = [
  ['library.main', 'library', -47, 14, 42.5],
  ['dining.lower', 'dining', 18, 14, 52],
  ['dining.upper', 'dining', 25, 18, 64],
  ['qiushi.main', 'classroom', -47, 14, -17],
  ['houde.main', 'classroom', -128, 10, -47],
  ['boxue.main', 'classroom', -164, 10, -47],
  ...residences.map(([id, , x, z, , depth, y]) => [id, 'dorm', x, y, z + depth / 2]),
].map(([id, kind, x, y, z]) => ({ id, kind, x, y, z }))

// Optional room modules own door animation, UI and cleanup. No placeholder UI.
export function roomRegistry(scene) {
  const handlers = new Map()
  return {
    register(id, handler) {
      const door = entrances.find((d) => d.id === id)
      if (!door || handlers.has(id) || typeof handler !== 'function')
        throw new Error('无效或重复的入口 ' + id)
      handlers.set(id, handler)
      return () => handlers.delete(id)
    },
    nearby({ x, y, z }) {
      return entrances.find(
        (d) => handlers.has(d.id) && Math.abs(d.y - y) < 1 && Math.hypot(x - d.x, z - d.z) < 2.5,
      )
    },
    interact(door) {
      return handlers.get(door.id)?.({ door, scene })
    },
  }
}
