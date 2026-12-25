// Centre lines in campus coordinates. Each point is [x,z,elevation].
// The rear climb gains height along the perimeter instead of crossing the dorm beds.
export const roads = [
  [
    [-101, 96, 10],
    [-101, 5, 10],
  ],
  [
    [-100, 0, 11],
    [-100, -106, 11],
  ],
  [
    [-86, -35, 14],
    [-12, -35, 14],
  ],
  [
    [-184, -37, 10],
    [-121, -37, 10],
  ],
  [
    [-184, -110, 10],
    [-105, -110, 10],
  ],
  [
    [-101, 48, 10],
    [-123, 48, 10],
    [-148, 35, 10],
    [-160, 23, 10],
    [-160, -37, 10],
  ],
  [
    [-184, 23, 10],
    [-160, 23, 10],
  ],
  [
    [-184, -37, 10],
    [-184, -120, 10],
    [-174, -131, 10],
    [-86, -131, 18],
    [-10, -131, 18],
    [41, -131, 22],
    [44, -131, 22],
    [117, -51, 22],
    [117, 27, 22],
  ],
  [
    [-48, -52, 18],
    [-48, -131, 18],
  ],
  [
    [-83, -54, 18],
    [-14, -54, 18],
    [-14, -131, 18],
  ],
  [
    [-8, -40, 18],
    [-8, -54, 18],
    [-14, -54, 18],
  ],
  [
    [-83, -54, 18],
    [-83, -131, 18],
  ],
  [
    [7, 27, 22],
    [117, 27, 22],
  ],
  [
    [47, 27, 22],
    [47, -62, 22],
    [47, -127.7, 22],
  ],
  [
    [83, 27, 22],
    [83, -88, 22],
  ],
  [
    [7, -62, 22],
    [107, -62, 22],
  ],
  [
    [47, -4, 22],
    [83, -4, 22],
  ],
  [
    [83, -39, 22],
    [117, -39, 22],
  ],
  [
    [11, -37, 22],
    [47, -37, 22],
  ],
  [
    [11, 27, 22],
    [11, -37, 22],
    [11, -62, 22],
  ],

  [
    [180, 88, 10],
    [180, 40, 10],
    [115, 40, 10],
    [115, 74, 10],
  ],
  [
    [-184, 88, 10],
    [-184, -37, 10],
  ],
  [
    [-184, 88, 10],
    [181, 88, 10],
  ],
]
export const segments = roads.flatMap((line) =>
  line.slice(1).map(([u, v, h], i) => {
    const [x, z, y] = line[i],
      length = Math.hypot(u - x, v - z)
    return { x, z, y, dx: u - x, dz: v - z, dy: h - y, length }
  }),
)
export function rearGrade(x, z) {
  if (z > -125) return null
  return 10 + 8 * Math.max(0, Math.min(1, (x + 174) / 88)) + 4 * Math.max(0, Math.min(1, (x + 10) / 51))
}
export function paveRoads(box) {
  for (const { x, z, y, dx, dz, dy, length } of segments) {
    // The gate cross street is drawn with its crossings in campus.js.
    if (z === 88 && dz === 0) continue
    const angle = Math.atan2(-dz, dx),
      slope = Math.atan2(dy, length)
    box(
      x + dx / 2,
      y + dy / 2 + 0.025,
      z + dz / 2,
      Math.hypot(length, dy) + 0.15,
      0.055,
      7,
      0x555e66,
      angle,
      0,
      slope,
    )
    for (let p = 2; p < length - 1; p += 5)
      box(
        x + (dx * p) / length,
        y + (dy * p) / length + 0.074,
        z + (dz * p) / length,
        2.25,
        0.025,
        0.12,
        0xffe8aa,
        angle,
        0,
        slope,
      )
    for (const s of [-1, 1])
      if (length > 9)
        box(
          x + dx / 2 - ((s * dz) / length) * 3.25,
          y + dy / 2 + 0.074,
          z + dz / 2 + ((s * dx) / length) * 3.25,
          Math.hypot(length, dy) - 6,
          0.025,
          0.11,
          0xf5efdb,
          angle,
          0,
          slope,
        )
  }
  // Backfill the strip under the two graded stretches.
  for (let i = -190; i < 190; i++) {
    const h = rearGrade(i + 0.5, -131)
    if (h > 10) box(i + 0.5, (10 + h) / 2 - 0.03, -133, 1, h - 10, 16, 0xcac4b9)
  }
}
