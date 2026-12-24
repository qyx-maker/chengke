export function terraces({ box, walls }) {
  const ivory = 0xeee6d7,
    steel = 0x526478
  function solid(x, y, z, w, h, d, color) {
    box(x, y, z, w, h, d, color)
    walls.push([x, z, w, d])
  }
  box(0, 4.99, 66, 380, 10, 60, 0xd1ccc0)
  // Retaining wall and four basketball courts beside the gate.
  box(113, 4.99, 129, 156, 10, 66, 0xb5afa3)
  box(47, 10.01, 124, 22, 0.04, 72, 0x408b82)
  for (let z = 97; z <= 151; z += 18) {
    box(47, 10.05, z, 20, 0.04, 15, 0xb0624d)
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16
      box(47 + 1.8 * Math.cos(a), 10.087, z + 1.8 * Math.sin(a), 0.09, 0.02, 0.37, ivory, -a)
    }
    for (const s of [-1, 1]) {
      box(47 + s * 9.9, 10.08, z, 0.1, 0.02, 15, ivory)
      box(47, 10.08, z + s * 7.45, 20, 0.02, 0.1, ivory)
      box(47 + s * 8, 10.09, z, 4, 0.04, 5, 0x477b71)
      solid(47 + s * 10.4, 11.6, z, 0.14, 3.2, 0.14, steel)
      box(47 + s * 10.4, 13.15, z, 0.12, 1, 1.8, ivory)
    }
    box(47, 10.08, z, 0.1, 0.02, 15, ivory)
  }
  for (const x of [35, 189]) box(x, 10.6, 129, 0.16, 1.2, 66, steel)
  box(112, 10.6, 162, 154, 1.2, 0.14, steel)
  for (let i = 0; i < 8; i++) {
    const h = 48 + (i % 3) * 13
    box(238 + (i % 2) * 28, h / 2, 165 - i * 34, 24, h, 21, 0xb6a796)
    for (let j = 4; j < h; j += 3.4) box(225.9 + (i % 2) * 28, j, 165 - i * 34, 0.25, 1.7, 19, steel)
  }
}
