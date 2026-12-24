import { stair } from './stairs.js'
import { flights } from './layout.js'

export function library({ box, sign, walls }) {
  const white = 0xf4eee1,
    glass = 0x42576b,
    cream = 0xd9cebb,
    trim = 0xaa6239
  for (const x of [-62.5, -31.5]) walls.push([x, 60, 1, 1])
  // A courtyard cut through stacked perimeter floors.
  for (let i = 0; i < 7; i++) {
    const y = 10 + 4 * i
    if (i === 0) for (const x of [-64.25, -29.75]) walls.push([x, 42.5, 26.5, 0.4])
    const right = [30.5, 30.5, 30.5, 29, 25, 25, 25][i] - 47
    const depth = i < 3 ? 17.5 : 15.7
    for (const x of [-62.5, -31.5]) box(x, y + 2, 60, 1, 4, 1, cream)
    box(-67.25, y + 3.8, 60, 20.5, 0.4, depth * 2, white)
    box((right - 37) / 2, y + 3.8, 60, right + 37, 0.4, depth * 2, white)
    box(-47, y + 3.8, 55 - depth / 2, 20, 0.4, depth - 10, white)
    box(-47, y + 3.8, 65.5 + depth / 2, 20, 0.4, depth - 11, white)
    if (i < 2) for (const z of [50, 71]) box(-47, y + 4.6, z, 20, 1.2, 0.11, cream)
  }
  for (const x of [-77.5, -16.5]) walls.push([x, 60, 0.5, 35])
  walls.push([-47, 77.5, 61, 0.5])
  box(-47, 13.46, 41.8, 24, 1.04, 1.6, trim)
  sign('国 际 大 楼    ·    图书馆 3号入口', -47, 13.55, 40.9, 22, 1.05, '#e3eeff', Math.PI)
  sign('图 书 馆', -47, 37.55, 77.52, 11, 1.32, '#142c43')
  for (const x of [-57, -37])
    for (const y of [14, 18]) {
      for (const z of [52, 61, 69]) {
        box(x, y + 0.5, z, 0.09, 1, 3.9, cream)
        box(x, y + 1.04, z, 0.12, 0.08, 4, glass)
      }
    }
  for (const x of [-69, -26])
    for (const z of [50, 56, 62, 68]) {
      box(x, 11.23, z, 6, 2.46, 0.68, trim)
      walls.push([x, z, 6, 0.68, 10, 13])
      for (let i = 0; i < 6; i++) {
        box(x, 10.24 + i * 0.38, z, 5.84, 0.3, 0.7, [0x475b60, 0x937350, 0x923d31][i % 3])
        for (let j = -12; j <= 12; j++)
          box(
            x + 0.23 * j,
            10.24 + i * 0.38,
            z,
            0.09,
            0.29,
            0.71,
            [glass, cream, trim][(j + 12 + i) % 3],
          )
      }
    }
  for (const f of flights) {
    const forward = f.start < f.end
    stair(box, {
      x: forward ? -57 : -37,
      y: Math.min(f.start, f.end),
      z: f.z,
      length: 20,
      width: 4,
      axis: 'x',
      direction: forward ? 1 : -1,
      tread: white,
      trim: glass,
    })
  }
  for (let i = 0; i < 6; i++) box(-47, 21.65, 51.75 + i * 3.5, 20, 0.08, 3.33, 0xbcd6dd)
  for (let x = -57; x <= -37; x += 4) box(x, 21.4, 60.5, 0.28, 0.5, 21, white)
  for (let z = 50; z <= 71; z += 3.5) box(-47, 21.4, z, 20, 0.5, 0.22, white)
}
