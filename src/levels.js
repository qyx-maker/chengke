import { rearGrade } from './roads.js'
import { bendHeight } from './bend.js'
import { rise } from './stairs.js'
// Rectangles are ordered top down. Stair cutouts override the base slabs.
export const slabs = [
  [-153, -107, -28, 21, 14],
  [-86, -52, -125, -40, 18],
  [-44, -10, -125, -40, 18],
  [-52, -44, -125, -52, 18],
  [-86, -10, -52, 36, 14],
  [-86, -16.5, 36, 78, 14],
  [-86, -40, 78, 84, 14],
  [-10, 7, -125, 8, 18],
  [-10, 7, 8, 36, 14],
  [7, 190, -125, 36, 22],
  [-104, -96, -106, 0, 11],
  [-121, -104, -38, -29, 11],
]
export const climbs = [
  [-130, 37, 10, 16, 16, 4],
  [-48, -40, 14, 12, 8, 4],

  [-96, 23, 10, 10, 8, 4, 1],
  [-96, -35, 11, 10, 7, 3, 1],
  [-28, 81, 10, 12, 6, 4, -1],

  [-10, -62, 18, 17, 8, 4, 1],
  [-113, -43, 10, 5, 7, 1, 0, 1],
  [-101, 5, 10, 5, 6, 1],
  [-101, -111, 10, 5, 6, 1, 0, 1],
].map(([x, z, y, length, width, height, dx = 0, dz = -1]) => ({
  x,
  z,
  y,
  length,
  width,
  height,
  axis: dx ? 'x' : 'z',
  direction: dx || dz,
}))
export function grade(x, z) {
  if (z <= -125) return rearGrade(x, z)
  const road = bendHeight(x, z)
  if (road !== null) return road

  for (const a of climbs) {
    const along = a.axis === 'x'
    const d = (along ? x - a.x : z - a.z) * a.direction
    if (d >= 0 && d <= a.length && Math.abs(along ? z - a.z : x - a.x) <= a.width / 2)
      return a.y + rise(d, a.length, a.height)
  }
  for (const [a, b, c, d, h] of slabs) if (x >= a && x <= b && z >= c && z <= d) return h
  return 10
}
