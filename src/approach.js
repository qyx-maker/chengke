import * as T from 'three'

// Estimated alignment of the curved drive visible left of the main stairs.
// Both the ramp mesh and the controller use these same cross sections.
export function drive(z) {
  const t = Math.max(0, Math.min(1, (142 - z) / 46))
  return {
    x: -43 - 58 * t * t * (3 - 2 * t),
    half: 5.2 + 4 * Math.sin(t * Math.PI) ** 2,
    height: 10 * t,
  }
}
export function onDrive(x, z) {
  if (z < 96 || z > 142) return false
  const lane = drive(z)
  return Math.abs(lane.x - x) < lane.half - 0.3
}
export function approach({ scene, box, shape, crown, random }) {
  const vertices = [],
    colors = []
  function strip(z, left, right, color, dy = 0) {
    const c = new T.Color(color)
    for (const [u, edge] of [
      [z, left],
      [z + 1, left],
      [z, right],
      [z + 1, left],
      [z + 1, right],
      [z, right],
    ]) {
      const v = drive(u)
      vertices.push(edge(v), v.height + dy, u)
      colors.push(c.r, c.g, c.b)
    }
  }
  for (let z = 96; z < 142; z++) {
    const l = (v) => v.x - v.half,
      r = (v) => v.x + v.half
    strip(z, () => -190, l, 0x758e4d)
    strip(z, r, () => -34.5, 0x71894a)
    strip(z, l, r, 0x4c555b, 0.035)
    // Paved edge follows the slope all the way to the library road.
    strip(z, (v) => r(v) - v.half * 0.36, r, 0xd5cec1, 0.055)
    strip(
      z,
      (v) => r(v) - v.half * 0.38,
      (v) => r(v) - v.half * 0.36,
      0xfaf0dc,
      0.07,
    )
    strip(z, l, (v) => l(v) + v.half * 0.33, 0x498781, 0.055)
    strip(
      z,
      (v) => l(v) + 0.15,
      (v) => l(v) + 0.34,
      0xf8edcd,
      0.065,
    )
    strip(
      z,
      (v) => r(v) - 0.34,
      (v) => r(v) - 0.15,
      0xf8edcd,
      0.065,
    )
    if (z % 6 < 3)
      strip(
        z,
        (v) => v.x - 0.094,
        (v) => v.x + 0.094,
        0xf3d793,
        0.068,
      )
    const v = drive(z)
    box(-34.6, v.height / 2, z + 0.5, 0.22, v.height, 1.02, 0x887d70)
    box(-190, v.height / 2, z + 0.5, 0.18, v.height, 1.02, 0x797765)
    for (const side of [-1, 1]) {
      const x = v.x + side * (v.half + 0.25)
      if (z % 2 === 0) box(x, v.height + 0.37, z, 0.09, 0.8, 0.09, 0x42515c)
      const next = drive(z + 1)
      const dx = next.x + side * (next.half + 0.25) - x
      box(
        x + dx / 2,
        v.height + 0.67,
        z + 0.5,
        0.11,
        0.12,
        Math.hypot(1, dx, 10 / 46),
        0xb9b9af,
        Math.atan(dx),
        Math.atan2(10 / 46, Math.hypot(1, dx)),
      )
      for (let j = 0; j < 6; j++) {
        const bx = x + side * (1 + random() * 7)
        if (bx < -35)
          shape(crown, bx, v.height + 0.27, z, 1.55, 1.28, 1.84, j % 3 ? 0x506a34 : 0x809746)
      }
    }
    if (z % 4 === 0) {
      for (let x = -180; x < v.x - v.half - 8; x += 11) {
        const h = 4 + random() * 4
        box(x, v.height + h * 0.25, z, 0.3, h * 0.5, 0.3, 0x66503c)
        shape(crown, x, v.height + h * 0.7, z, 6, h * 0.75, 6, 0x405c36, random())
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const surface = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true }))
  surface.receiveShadow = true
  scene.add(surface)
}
