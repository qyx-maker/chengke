// Both links run between the library and Qiushi forecourt, in campus metres.
export const gardenLinks = [-39, -27]
export const gardenPaths = [
  ...gardenLinks.map((x) => [x, 21, 6, 26]),
  [-37, 10, 27, 5],
  [-49, 23, 74, 6],
  [-14, 31.5, 5, 17],
  [-78, 32, 15, 9],
]

export function courtyard({ box, tree, walls, shape, crown, random }) {
  const wood = 0x996849,
    steel = 0x495866,
    stone = 0xe6ddcc
  function post(x, z) {
    box(x, 15.47, z, 0.105, 2.94, 0.105, wood)
    walls.push([x, z, 0.105, 0.105])
  }
  // Cross the two lanes at the cello without stepping through planted strips.
  for (const x of gardenLinks) {
    box(x, 14.039, 21, 6, 0.07, 26, stone)
    for (const side of [-1, 1]) box(x + side * 2.94, 14.08, 21, 0.1, 0.025, 26, 0x98897a)
    for (const row of [
      [13, 16, 19],
      [27, 30, 33],
    ]) {
      const end = row.at(-1),
        mid = (row[0] + end) / 2
      for (const z of row) {
        for (const s of [-1, 1]) {
          post(x + s * 2.85, z)
          box(x + s * 2.45, 16.98, z, 1.22, 0.09, 0.1, wood, 0, 0, -s * 0.62)
        }
        box(x, 17.33, z, 4, 0.11, 0.11, wood)
      }
      for (const s of [-1, 1]) {
        const edge = x + s * 2.85
        for (const h of [15.28, 15.98]) {
          box(edge, h, mid, 0.02, 0.02, end - row[0], steel)
          for (let j = 0; j < (end - row[0]) * 2; j++) {
            const z = row[0] + 0.25 + j * 0.5
            for (let blade = 0; blade < 4; blade++) {
              const a = (blade * Math.PI) / 2 + 0.25
              box(
                edge,
                h + 0.105 * Math.cos(a),
                z + 0.105 * Math.sin(a),
                0.055,
                0.22,
                0.105,
                h < 15.5 ? 0xf796a9 : 0x1aba99,
                0,
                a + 0.5,
              )
            }
            box(edge, h, z, 0.08, 0.066, 0.066, 0xffd05d)
          }
        }
        for (let z = row[0]; z < end; z += 0.3) {
          const dx = random() * 1.15
          shape(crown, edge - s * dx, 17.06 + dx * 0.36, z, 0.95, 0.5, 0.84, 0x548145)
          shape(
            crown,
            edge - s * dx,
            16.8 + dx * 0.36,
            z,
            0.28,
            0.78,
            0.31,
            random() < 0.5 ? 0xb69bd8 : 0xd1bce7,
          )
        }
      }
    }
  }
  for (let i = 0; i < 37; i++)
    for (let k = 0; k < 6; k++)
      box(-85 + i * 2, 14.091, 20.5 + k, 2, 0.024, 1, (i + k) % 2 ? 0x999b96 : stone)
  box(-37, 14.06, 10, 27, 0.11, 5, stone)
  box(-14, 14.05, 32.5, 5, 0.09, 15, stone)
  // Small marker faces away from the library. Leave both paths and the crossing clear.
  shape(crown, -54, 14.08, 31, 8, 0.38, 5.4, 0x759944)
  walls.push([-54, 31, 7.2, 4.2])
  for (const s of [-1, 1]) {
    const x = -54 + s * 0.96
    box(x, 14.34, 30.65, 0.78, 0.65, 0.82, 0xf3ebdb)
    walls.push([x, 30.65, 0.78, 0.82])
    for (let i = 0; i < 9; i++) {
      const dx = x + 0.32 * Math.sin(i * 2.4),
        z = 30.65 + 0.32 * Math.cos(i * 2.4)
      shape(crown, dx, 14.73, z, 0.39, 0.54, 0.38, 0x608543)
      shape(crown, dx, 14.93 + 0.15 * Math.sin(i), z, 0.32, 0.32, 0.31, 0xffbb38)
    }
  }
  // Roadside deck. Keep the outer edge and the approach from the stair clear.
  for (let j = 0; j < 32; j++)
    box(-78, 14.055, 27.6 + j * 0.29, 15, 0.1, 0.28, j % 3 ? 0xa47453 : 0x93654a)
  for (const x of [-80, -74]) {
    box(x, 16.98, 32, 4.8, 0.14, 4.9, 0xd88846)
    box(x, 15.5, 32, 0.11, 3, 0.11, steel)
    box(x, 14.9, 32, 1.1, 0.11, 2.5, stone)
    walls.push([x, 32, 1.1, 2.5])
    for (const s of [-1, 1]) {
      box(x + s * 1.05, 14.52, 32, 0.65, 0.1, 2.4, wood)
      walls.push([x + s * 1.05, 32, 0.65, 2.4])
      for (const dz of [-0.9, 0.9]) box(x + s * 1.05, 14.3, 32 + dz, 0.12, 0.5, 0.16, steel)
    }
  }
  for (const [z, len] of [
    [11.5, 15],
    [32.5, 11],
  ]) {
    box(-85.9, 15, z, 0.09, 0.09, len, steel)
    for (let j = 0; j <= len * 2; j++) box(-85.9, 14.5, z - len / 2 + j * 0.5, 0.04, 1, 0.04, steel)
    walls.push([-85.9, z, 0.09, len])
  }
  for (const x of [-59, -33]) {
    for (const z of [15, 30]) {
      if (x === -59 && z === 30) continue
      box(x, 14.045, z, 4.5, 0.08, 6, 0x78995b)
      tree(x, z, 1.1)
    }
  }
}
