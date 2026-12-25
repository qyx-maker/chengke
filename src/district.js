import { paveRoads } from './roads.js'
import { bendMesh } from './bend.js'
import { slabs, climbs, grade } from './levels.js'
import { stair } from './stairs.js'
export function district({ scene, box, tree, walls, shape, crown, random }) {
  const stone = 0xd2cbbc
  box(0, 4.99, -52.5, 380, 10, 177, stone)
  for (const [a, b, c, d, h] of slabs)
    box((a + b) / 2, (h + 10) / 2 - 0.01, (c + d) / 2, b - a, h - 10, d - c, stone)
  for (const a of climbs) stair(box, a)
  paveRoads(box)
  bendMesh(scene, box)
  for (const z of [10, 16]) tree(-14, z, 0.91)
  // Library retaining wall and parking edge opposite the side entrance.
  box(-93, 10.03, 61, 8, 0.05, 45, 0xcac4b9)
  box(-96.6, 10.065, 61, 0.72, 0.03, 45, 0x518ab3)
  box(-89, 10.2, 59, 4, 0.4, 39, 0x779653)
  for (let z = 42; z <= 76; z += 6) tree(-89, z, 0.92)
  for (let z = 40; z < 78; z += 4) box(-86.1, 12, z, 0.25, 4, 0.45, 0xb9aea2)
  for (const z of [23, 40, 86])
    for (let i = -4; i <= 4; i++) box(-101, 10.085, z + i * 0.68, 7.5, 0.025, 0.36, 0xf7f4e6)
  for (const [a, b] of [
    [44, 56],
    [62, 77],
  ]) {
    box(-110, 10.02, (a + b) / 2, 9, 0.04, b - a, 0x737b80)
    for (let z = a; z <= b; z += 3) box(-110, 10.06, z, 8, 0.03, 0.095, 0xf6f3ed)
    box(-114, 10.06, (a + b) / 2, 0.1, 0.03, b - a, 0xf6f3ed)
  }
  box(-123, 10.025, 40, 35, 0.05, 6, 0xded6c4)
  for (const x of [-141, -119]) {
    bed(x, 29, 4, 15)
    for (const z of x === -119 ? [23] : [24, 33]) tree(x, z, 0.93)
  }
  for (const x of [-133, -127]) box(x, 14.012, 17, 5, 0.03, 7, 0xd6cebd)
  function bed(x, z, w, d) {
    const y = grade(x, z)
    box(x, y + 0.22, z, w, 0.44, d, 0xf3ead9)
    box(x, y + 0.46, z, w - 0.3, 0.2, d - 0.3, 0x62823f)
    walls.push([x, z, w, d])
    for (let i = 0; i < 30; i++)
      shape(
        crown,
        x + (random() - 0.5) * (w - 0.7),
        y + 0.68,
        z + (random() - 0.5) * (d - 0.7),
        0.75,
        0.54,
        0.75,
        i % 3 ? 0x597738 : 0x993f46,
      )
  }
  for (const x of [-57, -37]) bed(x, -3, 5, 15)
  bed(-117.8, -34, 3.4, 7)
  for (const z of [-58, -90]) for (const x of [-150, -142]) bed(x, z, 2.8, 13)
  // Third-floor link over the north-south garden walk.
  for (const h of [18.1, 21.65]) box(-146, h, -74, 14, 0.35, 6, stone)
  for (const side of [-1, 1]) {
    box(-146, 18.65, -74 + side * 2.9, 14, 1, 0.18, stone)
    for (let x = -152; x <= -140; x += 3) box(x, 19.9, -74 + side * 2.9, 0.18, 3.5, 0.16, 0x485963)
  }
  for (const x of [15, 41, 53, 77, 89, 116, 132, 164, -83, -55, -41, -18, -178, -113]) {
    for (let z = x > 0 ? 17 : -57; z > -119; z -= 10) {
      if (
        Math.abs(z + 62) <= 6 ||
        Math.abs(z + 54) < 5 ||
        Math.abs(z + 38) < 5 ||
        Math.abs(z + 4) < 5 ||
        x === 116 ||
        x === -83 ||
        x === -18 ||
        (x > 40 && Math.abs(z - ((x - 44) * 80) / 73 + 131) < 8)
      )
        continue
      box(x, grade(x, z) + 0.005, z, 4, 0.03, 8, 0x7d9e56)
      tree(x, z, 1.12)
    }
  }
  for (const [x, z, w, d] of [
    [65, 7, 18, 22],
    [65, -90, 18, 38],
    [100, -80, 19, 60],
    [145, -45, 45, 110],
    [30, -42, 18, 22],
  ])
    box(x, 22.002, z, w, 0.02, d, 0x89a95c)
  // Upper terrace edge facing the pool, skywalk supported by the retaining wall.
  for (const [a, b] of [
    [25, 64],
    [74, 190],
  ]) {
    box((a + b) / 2, 23, 35.8, b - a, 0.12, 0.12, 0x435366)
    for (let x = a; x < b; x += 1.6) box(x, 22.52, 35.8, 0.09, 1, 0.09, 0x435366)
  }
  for (let x = 116; x < 188; x += 5) {
    box(x, 16, 36, 0.44, 12, 0.55, 0xaba89c)
    tree(x, 33, 0.94)
  }
  for (const x of [-58, -36]) {
    for (const z of [-32, -37.5]) box(x, 14.07, z, 4, 0.08, 0.12, 0xecebe4)
  }
  for (let i = 0; i < 8; i++) box(-48, 14.07, -38 + i * 0.85, 6, 0.06, 0.44, 0xf2efe8)
  for (const x of [-128, -162]) for (const z of [-42, -32]) box(x, 10.045, z, 13, 0.09, 2.5, 0xc0b9ab)
  for (const z of [9, 16]) tree(-82, z)
}
