import { rise, stair } from './stairs.js'
import { banks, bankHeight } from './food-route.js'
// Seen from the library, +Z is screen right and +X is toward the dining hall.
export const streetShops = [
  [73.5, '蜜雪冰城', 0xc52a37],
  [66.5, '绝味鸭脖', 0xa82630],
  [59.5, '茶百道', 0x1879ad],
  [52.5, '电脑维修', 0x324562],
]
export const lift = { x: 45, z: 65 }
export const nearLift = (x, z) => Math.abs(x - lift.x) < 1.85 && Math.abs(z - lift.z) < 1.85
export const hall = (x, z) => x >= 25 && x <= 113 && (x < 64 ? z >= 40 && z <= 80 : z >= 36 && z <= 76)
// External landings are separate from the two dining rooms.
const decks = [
  [-16.5, 25, 75, 81.5, 14],
  [-16.5, 25, 37, 44, 14],
  [-16.5, 7, 36, 37, 14],
  [-16.5, -12, 44, 75, 14],
  // The commercial flight ends on the west edge of a shop-roof plaza.
  [0, 25, 44, 54, 14],
  [8.8, 25, 54, 56, 14],
  [9.6, 25, 56, 75, 14],
  [10, 25, 72, 85, 18],
  [17.5, 25, 37, 72, 18],
  [17, 25, 36, 49, 22],
  [25, 36, 80, 85, 18],
  [25, 53, 40, 80, 14],
  [59, 64, 40, 80, 14],
  [53, 59, 40, 56, 14],
  [53, 59, 72, 80, 14],
  [25, 64, 40, 80, 18],
  [74, 113, 36, 76, 14],
]
export const bridge = (x, z) => decks.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)
export function beltDirection(x, z, y) {
  const bank = banks.find(
    (b) =>
      Math.abs(x - b.belt) < 0.88 &&
      (z - b.start) * b.dir > 0 &&
      (z - b.start) * b.dir < b.length &&
      Math.abs(y - bankHeight(b, x, z)) < 0.25,
  )
  return bank?.dir ?? 0
}
export function diningHeight(x, z, prev = 10) {
  if (x >= 64 && x <= 74 && z >= 36 && z <= 76) return 10 + rise(74 - z, 20) + rise(52 - z, 16, 8)
  if (z < 36 || z > 85 || x < -16.5 || x > 113) return null
  if (x >= 53 && x <= 59 && z >= 56 && z <= 72 && prev < 16) return 10 + rise(72 - z, 16)
  let floor = 10
  const take = (h) => {
    if (Math.abs(prev - h) < Math.abs(prev - floor)) floor = h
  }
  for (const [a, b, c, d, y] of decks) if (x >= a && x <= b && z >= c && z <= d) take(y)
  for (const b of banks) {
    const run = (z - b.start) * b.dir
    if (x < b.left || x > b.right || run < 0 || run > b.length) continue
    const h = bankHeight(b, x, z)
    if (prev > b.y - 2) return h
    take(h)
  }
  return floor
}
export function dining({ box, sign, walls }) {
  const stone = 0xebe5d8,
    steel = 0x354956,
    bronze = 0xaa693b,
    glass = 0x35546a
  const column = (x, z, h = 4) => {
    box(x, 10 + h / 2, z, 0.62, h, 0.62, stone)
    walls.push([x, z, 0.62, 0.62, 9, 10 + h - 0.01])
  }
  const rail = (x, z, len, along = false) => {
    walls.push([x, z, along ? len : 0.09, along ? 0.09 : len, 14, 15.05])
    for (const h of [0.15, 0.98]) box(x, 14 + h, z, along ? len : 0.09, 0.09, along ? 0.09 : len, steel)
    for (let j = 0; j <= len; j++)
      box(x + (along ? j - len / 2 : 0), 14.5, z + (along ? 0 : j - len / 2), 0.045, 1, 0.045, steel)
  }
  function shop(x, z, w, name, color, angle = 0, dy = 0) {
    const side = Math.sin(angle),
      front = Math.cos(angle)
    const part = (off, y, d, width, h, t, tint) =>
      box(x + off * front + d * side, y + dy, z - off * side + d * front, width, h, t, tint, angle)
    part(0, 11.65, 0, w, 3.3, 0.25, glass)
    for (let i = -w / 2; i <= w / 2; i += 1.4) part(i, 11.46, 0.16, 0.07, 2.92, 0.08, steel)
    part(0, 12.98, 0.24, w, 0.85, 0.5, color)
    if (!dy) part(0, 13.49, 0.48, w + 0.12, 0.11, 1, stone)
    for (let j = -2; j <= 2; j++) {
      part(j * 0.78, 11.65, 0.19, 0.61, 0.88, 0.025, j % 2 ? 0xead29f : color)
      part(j * 0.78, 11.42, 0.22, 0.46, 0.075, 0.02, 0xf7efdd)
    }
    part(0, 11.04, 0.18, w, 0.1, 0.06, stone)
    if (name)
      sign(
        name,
        x + 0.51 * side,
        13 + dy,
        z + 0.51 * front,
        Math.min(6, w - 0.3),
        0.7,
        '#fff4cd',
        angle,
      )
    walls.push([x, z, side ? 0.6 : w, 0.6, side ? w : 0.6, 9 + dy, 13.5 + dy])
  }
  for (const z of [48, 56, 64, 72]) {
    for (const x of [-13, 22, 34, 49, 61, 85, 103]) {
      box(x, 13.6, z, 3.7, 0.08, 0.16, 0xfff5d7)
      box(x, 13.56, z, 3.6, 0.035, 0.12, 0xfff5d7)
    }
  }
  // The lower arcade runs inward from the gate beside the first stair.
  shop(-16.08, 44, 7.6, '理发', 0x363b42, Math.PI / 2)
  const corner = 0xc52a37
  for (const [z, name, color] of streetShops) {
    // Opposing corner storefronts. Leave unconfirmed units unsigned.
    shop(-13.3, z, 6.8, z === 73.5 ? '瑞幸咖啡' : '', z === 73.5 ? 0x174da4 : 0x4b625e, Math.PI / 2)
    box(-14.9, 11.75, z, 3.2, 3.5, 7, 0x595e63)
    walls.push([-14.9, z, 3.2, 7, 9, 13.56])
    shop(11.5, z, 6.8, name, color, -Math.PI / 2)
    box(14.25, 11.75, z, 5.5, 3.5, 7, 0x595e63)
    walls.push([14.25, z, 5.5, 7, 9, 13.56])
  }
  shop(-14.9, 77, 3.2, '瑞幸咖啡', 0x174da4)
  shop(14.25, 77, 5.5, '蜜雪冰城', corner)
  // Two vendors to the left of the recessed lower entrance.
  shop(18, 42, 3.8, '', 0x43677c, -Math.PI / 2, 4)
  shop(18, 46, 3.8, '', 0x427357, -Math.PI / 2, 4)
  box(17.6, 17.28, 48, 1.15, 0.98, 15.6, 0x927046)
  sign('汇 百 味     休闲餐厅', 17, 17.25, 48, 12, 0.86, '#fff8df', -Math.PI / 2)
  for (const z of [48.35, 55.65]) {
    box(18, 15.45, z, 0.3, 2.9, 0.76, glass)
    walls.push([18, z, 0.3, 0.76, 14, 17])
  }

  box(21.5, 14.035, 52, 7, 0.07, 6.8, 0x90443e)

  for (const x of [29, 34, 39, 44, 49, 54, 59, 63, 76, 83, 90, 97, 104, 111])
    column(x, x < 64 ? 79 : 75)
  for (const x of [30, 49, 62, 77, 109]) for (const z of [40, 55]) column(x, x < 64 ? z + 4 : z)
  for (const [x, w] of [
    [42, 11],
    [56, 14],
    [92, 31],
  ]) {
    box(x, 11.8, x < 64 ? 45 : 41, w, 3.6, 10, 0x777572)
    walls.push([x, x < 64 ? 45 : 41, w, 10, 9, 13.95])
  }
  shop(42, 50, 11, '快递站', 0x376799)
  shop(56, 50, 14, '大超市', 0x3b795a)
  // Open gallery above the commercial street.
  for (const [a, b, c, d, y] of decks) {
    box((a + b) / 2, y - 0.12, (c + d) / 2, b - a, 0.24, d - c, stone)
    box((a + b) / 2, y - 0.255, (c + d) / 2, b - a - 0.12, 0.06, d - c - 0.12, 0xbab09e)
  }
  // Gate-side colonnade. Upper ring remains clear over the entrance below.
  for (const x of [-15, -12, -9, 15, 18, 21, 24]) {
    column(x, 81)
    box(x, 13.34, 81, 1.14, 0.42, 1.1, stone)
  }
  for (const x of [-14.25]) box(x, 14.012, 59.5, 0.22, 0.024, 31, 0xb7a991)
  for (const z of [75.6, 80.8]) box(4.25, 14.012, z, 41, 0.024, 0.22, 0xb7a991)
  rail(-12, 59.5, 31)
  rail(0, 49, 10)
  rail(0.4, 54, 0.8, true)

  rail(8.8, 55, 2)
  rail(9.2, 56, 0.8, true)
  rail(9.6, 65.5, 19)
  rail(-1.2, 75, 21.6, true)
  rail(4.25, 81.45, 41, true)
  rail(-6, 44, 12, true)
  for (const [x, z, w, d] of [
    [10, 78.5, 0, 13],
    [36, 82.5, 0, 5],
    [23, 85, 26, 0],
  ]) {
    box(x, 19, z, w || 0.08, 0.09, d || 0.08, steel)
    for (let i = 0; i <= w + d; i++)
      box(x + (w ? i - w / 2 : 0), 18.5, z + (d ? i - d / 2 : 0), 0.05, 1, 0.05, steel)
    walls.push([x, z, w || 0.08, d || 0.08, 18, 19.1])
  }
  for (const z of [76, 83]) column(17.5, z, 8)
  // The projecting wing sits over the two vendors. The upper landing is recessed.
  box(24.65, 19.82, 44, 0.24, 3.62, 13.7, 0x777676)
  for (const z of [38.6, 42.6, 46.6, 49.6]) {
    box(24.5, 19.84, z, 0.16, 1.9, 1.85, glass)
    box(24.4, 19.84, z, 0.06, 1.9, 0.085, steel)
  }
  box(17.2, 24.45, 38.6, 0.28, 4.9, 5.2, 0x203645)
  box(21, 27.25, 38.55, 8, 0.48, 5.1, stone)
  for (const z of [36.5, 37.9, 39.3, 40.7]) box(17, 24.5, z, 0.12, 4.8, 0.09, steel)
  // Dark portal at the left landing, open all the way to the dorm road.
  for (const x of [17.3, 24.7]) {
    column(x, 37, 12)
    box(x, 24, 36.8, 0.6, 4, 0.6, steel)
    walls.push([x, 36.8, 0.6, 0.6, 22, 26])
  }
  box(21, 26.2, 37, 8, 0.55, 2.4, steel)
  for (const x of [18.25, 23.75]) {
    box(x, 24, 37, 1.3, 4, 0.2, glass)
    walls.push([x, 37, 1.3, 0.2, 22, 26])
  }
  for (const z of [37, 39, 41, 43, 45, 47, 49]) box(17, 22.5, z, 0.06, 1, 0.06, steel)
  box(17, 23, 42.5, 0.08, 0.08, 13, steel)
  for (const x of [-14, -10, -6, 6, 12, 18, 24]) {
    if (x !== 12 && x !== 18 && x !== 24) column(x, 79)
    if (x !== 18 && x !== 24) column(x === -6 ? -3 : x === -10 ? -12.6 : x, 38)
  }
  for (const z of [48, 56, 64, 72]) {
    column(-13.3, z)
    if (z === 48) column(1.25, z)
    if (z !== 48) column(18, z)
  }
  for (const x of [-5.5, 5.5]) {
    box(x, 11.77, 81.5, 0.68, 3.54, 1.3, bronze)
    walls.push([x, 81.5, 0.68, 1.3, 9, 13.7])
  }
  box(0, 13.72, 81.5, 11.7, 0.52, 1.32, bronze)
  sign('厚德　博学　求是　创新', 0, 13.72, 82.19, 9, 0.44, '#ffead0')
  stair(box, { x: 56, y: 10, z: 72, length: 16, width: 6 })
  stair(box, { x: 69, y: 10, z: 74, length: 20, width: 10 })
  box(69, 13.8, 53, 10, 0.4, 2, stone)
  stair(box, { x: 69, y: 14, z: 52, length: 16, width: 10, height: 8 })
  for (const b of banks) {
    const x = b.belt
    const mid = b.start + (b.dir * b.length) / 2
    stair(box, { x: b.steps, y: b.y, z: b.start, direction: b.dir, length: b.length, width: b.width })
    const tilt = -b.dir * Math.atan(4 / b.length)
    const span = Math.hypot(b.length, 4)
    box(x, b.y + 1.67, mid, 2, 0.22, span, steel, 0, tilt)
    for (const t of [0, 1]) {
      const z = b.start + b.dir * (t * b.length + (t ? 0.26 : -0.26))
      for (const side of [-1, 1]) {
        box(x + side * 0.94, b.y + 4 * t + 0.45, z, 0.15, 1, 0.58, steel)
        box(x + side * 0.94, b.y + 4 * t + 0.99, z, 0.18, 0.095, 0.62, 0x18202a)
      }
    }
    for (const side of [-1, 1]) {
      const edge = x + 0.94 * side
      box(edge, b.y + 1.91, mid, 0.14, 0.55, span, 0x858e90, 0, tilt)
      for (let i = 0; i <= b.length; i++)
        box(edge, b.y + 0.56 + (4 * i) / b.length, b.start + i * b.dir, 0.055, 0.85, 0.065, steel)
      box(edge, b.y + 2.83, mid, 0.095, 0.08, span, 0xb6c7cc, 0, tilt)
      box(edge, b.y + 2.98, mid, 0.17, 0.115, span, 0x15252c, 0, tilt)
      walls.push([edge, mid, 0.08, b.length - 0.4, b.y - 0.05, b.y + 5])
    }
    for (const t of [0, 1])
      box(x, b.y + 4 * t + 0.02, b.start + b.dir * t * b.length, 2, 0.06, 0.68, steel)
  }
  for (const x of [43, 47]) {
    box(x, 14, 64.85, 0.11, 8, 3.7, steel)
    walls.push([x, 64.85, 0.11, 3.7])
  }
  for (const y of [10, 14]) {
    box(45, y + 1.8, 63, 4, 3.6, 0.3, steel)
    for (const x of [44.28, 45.72]) box(x, y + 1.45, 63.2, 1.4, 2.9, 0.09, 0xadb7b9)
    sign('电梯  ' + (y === 10 ? '1F' : '2F'), 45, y + 3.25, 63.18, 3, 0.48, 'white')
  }
  walls.push([45, 63, 4, 0.5])
  // Recessed dining pavilion and separate sports hall flank the through stairs.
  for (const [x, w, title] of [
    [44.5, 39, '学生食堂'],
    [93.5, 39, '艺体中心'],
  ]) {
    const food = x < 64
    const center = food ? 60 : 56
    const roof = food ? 27.5 : 24
    const bands = food ? [17.7, 22.25, roof] : [17.7, 21.4, roof]
    for (const z of [center - 19.5, center + 19.5]) {
      const sections =
        food && z > 70
          ? [
              [25, 27, 14],
              [27, 34, 21.4],
              [34, 64, 14],
            ]
          : [[x - w / 2, x + w / 2, 14]]
      for (const [a, b, low] of sections) {
        box((a + b) / 2, (low + roof) / 2, z, b - a, roof - low, 0.35, glass)
        walls.push([(a + b) / 2, z, b - a, 0.35, low - 0.02, roof])
        for (let k = a; k <= b; k += 2) box(k, (low + roof) / 2, z, 0.14, roof - low, 0.62, steel)
      }
      if (food && z > 70) {
        box(30.5, 16, z, 7, 4, 0.35, glass)
        walls.push([30.5, z, 7, 0.35, 14, 17.99])
      }
      for (const h of bands) box(x, h, z, w + 0.9, 0.84, 1.5, stone)
    }
    for (const side of [-1, 1]) {
      const edge = x + (side * w) / 2
      if (edge === 25) {
        for (const [y, door, name] of [
          [14, 52, ''],
          [18, 64, '北 山 苑    美食餐厅'],
        ]) {
          for (const [a, b] of [
            [40, door - 4],
            [door + 4, 80],
          ]) {
            box(edge, y + 1.8, (a + b) / 2, 0.38, 3.6, b - a, glass)
            walls.push([edge, (a + b) / 2, 0.38, b - a, y - 0.01, y + 3.6])
            for (let j = a + 1; j < b; j += 2) box(edge - 0.23, y + 1.8, j, 0.12, 3.6, 0.12, steel)
          }
          if (!name) continue
          box(24.45, y + 3.32, door, 1.5, 0.95, 13, 0xb7a68a)
          for (const side of [-1, 1]) {
            box(24.98, y + 1.5, door + side * 3.52, 0.19, 3, 0.94, glass)
            box(24.8, y + 1.5, door + side * 3, 0.13, 3, 0.095, steel)
            walls.push([25, door + side * 3.52, 0.2, 0.94, y, y + 3])
          }
          sign(name, 23.66, y + 3.34, door, 10, 0.9, '#fff8e6', -Math.PI / 2)
        }
        box(25, 24.5, center, 0.4, 6.2, 40, 0x626a70)
        for (let k = 43; k <= 78; k += 4) {
          box(24.75, 24.4, k, 0.14, 1.6, 2.3, glass)
          box(24.62, 24.4, k, 0.1, 1.6, 0.08, steel)
        }
      } else box(edge, (17 + roof) / 2, center, 0.45, roof - 17, 40, glass)
      for (const z of edge === 25 ? [44, 53, 68, 73] : [37, 46, 56, 60, 72, 74])
        column(edge, z + (food ? 4 : 0), roof - 10)
      for (const h of bands) box(edge, h, center, 1.4, 0.84, 40, stone)
      if (edge !== 25)
        sign(title, edge + side * 0.74, 17.7, center, 6, 0.73, '#303e40', (side * Math.PI) / 2)
    }
    box(x, roof, center, w, 0.52, 39, x < 64 ? 0x70844e : 0xacb7bb)
    box(x, roof - 0.32, center, w, 0.14, 39, stone)
    for (let z = center - 16; z <= center + 16; z += 4) {
      box(x, roof - 0.62, z, w, 0.44, 0.26, steel)
      box(x, roof - 0.88, z, w - 3, 0.075, 0.14, 0xfff3c8)
    }
    for (let i = -4; i <= 4; i++)
      box(
        x + i * 0.7 - (food ? -10 : 11),
        (14 + roof) / 2,
        center + 20.47,
        0.32,
        roof - 13.6,
        0.35,
        bronze,
      )
  }
  // Dining benches, badminton nets, basketball key and fitness bars.
  for (const level of [14, 18])
    for (const z of [52, 59, 74])
      for (const x of [31, 37, 43, 49]) {
        if (x === 31) continue
        box(x, level + 0.78, z, 3, 0.12, 1.1, 0xbb8657)
        for (const d of [-1, 1]) {
          box(x, level + 0.43, z + d, 3, 0.11, 0.4, 0x946441)
          box(x + d, level + 0.38, z, 0.12, 0.76, 2.3, steel)
        }
        walls.push([x, z, 3, 2.35, level - 0.02, level + 2])
      }
  for (const x of [81, 89, 101]) {
    const w = x === 101 ? 12 : 6,
      d = x === 101 ? 24 : 13
    box(x, 14.03, 56, w, 0.06, d, x === 101 ? 0xc59965 : 0x31867d)
    for (const s of [-1, 1]) {
      box(x + (s * w) / 2, 14.075, 56, 0.07, 0.02, d, stone)
      box(x, 14.075, 56 + (s * d) / 2, w, 0.02, 0.07, stone)
      if (x !== 101) box(x + s * 3, 14.8, 56, 0.09, 1.6, 0.09, steel)
      else {
        box(x, 15.95, 56 + s * 12, 0.12, 3.9, 0.12, steel)
        box(x, 17.48, 56 + s * 12, 1.85, 1, 0.12, stone)
        box(x, 17.05, 56 + s * 11.65, 0.54, 0.07, 0.55, bronze)
      }
    }
    if (x !== 101) {
      for (let j = 0; j < 10; j++) box(x, 14.77 + j * 0.085, 56, 6, 0.023, 0.02, steel)
      walls.push([x, 56, 6, 0.1, 14, 16])
    }
  }
  for (let x = 80; x < 92; x += 3) {
    for (const s of [-1, 1]) box(x + s, 15.2, 70, 0.09, 2.4, 0.09, steel)
    box(x, 16.4, 70, 2.1, 0.1, 0.1, 0xe6ad4e)
  }
  box(144, 10.6, 60, 54, 1.2, 30, stone)
  box(144, 11.22, 60, 50, 0.08, 25, 0x62bedd)
  for (let i = 1; i < 10; i++) box(144, 11.28, 47.5 + i * 2.5, 50, 0.05, 0.11, 0x2569a6)
  walls.push([144, 60, 54, 30])
  for (let x = 118; x < 171; x += 6) box(x, 12.4, 75, 0.12, 2.4, 0.12, steel)
  box(144, 13.6, 75, 54, 0.12, 0.12, steel)
}
