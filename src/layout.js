import { gardenPaths } from './courtyard.js'
import { residences } from './residences.js'
import { bendPoint } from './bend.js'
import { grade as districtHeight } from './levels.js'
export { grade as districtHeight } from './levels.js'
import { gateFloor } from './entrance.js'
import { drive, onDrive } from './approach.js'
import { rise } from './stairs.js'
import { diningHeight } from './dining.js'
// Local metres. Negative Z points from the entrance into campus.
export const bounds = { left: -190, right: 190, back: -141, front: 162 }
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export function ground(z) {
  const run = clamp(124 - z, 0, 28)
  const section = Math.floor(run / 7)
  return 2.5 * (section + Math.min(1, (run - section * 7) / 6))
}
// type, name, x, z, width, depth, floors
export const blocks = [
  ['library', '图书馆', -47, 60, 61, 35, 7],
  ['pool', '游泳池', 144, 60, 54, 30, 1],
  ['food', '学生食堂', 44.5, 56, 39, 40, 3],
  ['gym', '艺体中心', 93.5, 56, 39, 40, 3],
  ['class', '求是楼 主楼', -47, -23, 62, 12, 5],
  ...[-70, -24].map((x, i) => ['class', '求是楼 ' + (i ? '东翼' : '西翼'), x, -5, 16, 24, 5]),
  ['class', '厚德楼', -128, -74, 23, 54, 6],
  ['class', '博学楼', -164, -74, 23, 54, 6],
  ['class', '学术报告厅', -130, -7, 42, 40, 3],
  ['class', '教师公寓 C4', 30, -7, 17, 46, 12],
  ...residences.map(([id, name, x, z, w, d, y]) => ['dorm', name, x, z, w, d, y === 22 ? 13 : 12]),
]
// label, spawn X/Z, bearing in radians, map pin X/Z
export const stops = [
  ['校门外', -17, 155, 0, -17, 131],
  ['图书馆', -47, 31, Math.PI, -47, 60],
  ['求是楼', -47, 8, 0, -47, -10],
  ['田径场', 58, 112, 1.78, 124, 124],
  ['敬雅楼', 83, 25, 0, 100, -6],
  ['汇百味 · 北山苑', 3, 81, 0, 43, 56],
  ['游泳池', 144, 77, 0, 144, 60],
]
// Estimated pedestrian circuit. Shared by the paving, radar and route tests.
export const walks = [
  [-61, 81, 42, 4],
  [-47, 40.5, 70, 2.6],
  [-82, 60, 4, 46],
  [-12, 60, 4, 46],
  [-21, 81, 14, 4],
  [-82, 38, 4, 3],
  [-12, 38, 4, 3],
]
export const paths = [
  ...walks,
  ...Array.from({ length: 46 }, (_, i) => {
    const z = 96.5 + i,
      v = drive(z)
    return [v.x, z, v.half * 2, 1.05]
  }),
  [-48, -35, 98, 7],
  [-48, -88, 8, 100],
  [83, -46, 8, 135],
  [47, -15, 7, 80],
  [64, -62, 114, 7],
  [98.5, 27, 183, 8],
  ...Array.from({ length: 24 }, (_, i) => [...bendPoint(i / 23).slice(0, 2), 6, 6]),
  [4, 60, 6, 12],
  [9, 50, 18, 6],
  [-100, -42, 8, 135],
  [-113, -35, 17, 10],
  [-146, -37, 68, 8],
  [-146, -74, 7, 54],
  [-31.6, 110, 4, 28],
  [-17, 139, 6, 30],
  [69, 55, 10, 38],
  [-47, -4, 7, 25],
  [-101, 50.5, 8, 91],
  [-130, 29, 16, 16],
  [-116, 40, 30, 5],
  [-91, 23, 10, 8],
  ...gardenPaths,
  [0, 108, 58, 78],
  [4.25, 78.25, 41.5, 6.5],
  [4.25, 40.5, 41.5, 7],
  [20, 59.5, 4, 31],
  [0, 60, 4, 50],
  [47, 124, 20, 70],
]
export function canWalk(x, z, walls, y = surface(x, z)) {
  if (x < bounds.left || x > bounds.right || z < bounds.back || z > bounds.front) return false
  if (x < -34.5 && z > 96 && z < 142) return onDrive(x, z) && !blocked(x, z, walls, y)
  if (x >= 35 && z > 96) return x <= 188.5 && z <= 161 && !blocked(x, z, walls, y)
  if (z >= 128 && z <= 134 && x < -33.6 && x >= -34.5) return false
  if (z > 159 || (z >= 124 && x > 34)) return false
  if (x < -29 && x >= -34.5 && z > 96 && z < 124) return !blocked(x, z, walls, y)
  if (z > 96 && z < 124 && (Math.abs(x) > 24.4 || Math.abs(x) < 5.6)) return false
  return !blocked(x, z, walls, y)
}
function blocked(x, z, walls, y) {
  return walls.some(
    ([cx, cz, w, d, low = -Infinity, high = Infinity]) =>
      y >= low && y < high && Math.abs(x - cx) < w / 2 + 0.34 && Math.abs(z - cz) < d / 2 + 0.34,
  )
}

// Same X/Z may be a lobby, a stair flight or an upper gallery.
// Select the surface connected to the last grounded height, never the jump apex.
export const inLibrary = (x, z) => x > -77.5 && x < -16.5 && z > 42.5 && z < 77.5
export const flights = [
  { z: 57, start: 10, end: 14 },
  { z: 65, start: 18, end: 14 },
]
export function surface(x, z, previous = 10) {
  if (x < -34.5 && z >= 96 && z <= 142) return drive(z).height
  const gate = gateFloor(x, z, previous)
  if (gate !== null) return gate
  if (x >= 35 && z >= 96) return 10
  if (z <= 36 || (x <= -16.5 && z <= 84 && !inLibrary(x, z))) return districtHeight(x, z)
  const dining = diningHeight(x, z, previous)
  if (dining !== null) return dining
  if (!inLibrary(x, z)) return ground(z)
  const levels = [10]
  if (x <= -57 || x >= -37 || z <= 50 || z >= 71) levels.push(14, 18)
  else
    for (const f of flights) {
      if (Math.abs(z - f.z) <= 2) {
        const y = Math.min(f.start, f.end) + rise(f.start < f.end ? x + 57 : -37 - x, 20)
        if (y < 12.4) levels.length = 0
        levels.push(y)
      }
    }
  previous -= 4
  return 4 + levels.reduce((a, b) => (Math.abs(previous - a) < Math.abs(previous - b) ? a : b))
}
export function stepTo(x, z, previous, walls) {
  const next = surface(x, z, previous)
  if (!canWalk(x, z, walls, next)) return null
  return Math.abs(next - previous) <= 0.22 ? next : null
}
