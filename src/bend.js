import * as T from 'three'

// Estimated bend around Jingshen 1. Same circular sections for mesh and footing.
const radius = 15,
  half = 3.5
const arc = (radius * Math.PI) / 2,
  run = arc + 52
// Arc first, then a tangent beside the dormitory. Ease into the grade at both ends.
export function bendPoint(t, offset = 0) {
  const distance = t * run
  const a = Math.min(distance / radius, Math.PI / 2)
  return [
    7 - (radius + offset) * Math.sin(a),
    12 + (radius + offset) * Math.cos(a) - Math.max(0, distance - arc),
    22 - 4 * t * t * (3 - 2 * t),
  ]
}
export function bendHeight(x, z) {
  if (x > 7 || z < -40) return null
  if (z < 12) return Math.abs(x + 8) <= half ? bendPoint((arc + 12 - z) / run)[2] : null
  if (Math.abs(Math.hypot(7 - x, z - 12) - radius) > half) return null
  return bendPoint((Math.atan2(7 - x, z - 12) * radius) / run)[2]
}
export function bendMesh(scene, box) {
  const vertices = [],
    colors = []
  function strip(i, a, b, color, drop = 0, raise = 0) {
    const c = new T.Color(color)
    for (const [k, r, h] of [
      [0, a, 0],
      [0, b, drop],
      [1, b, drop],
      [0, a, 0],
      [1, b, drop],
      [1, a, 0],
    ]) {
      const [x, z, y] = bendPoint((i + k) / 144, r)
      vertices.push(x, y + 0.035 + raise - h, z)
      colors.push(c.r, c.g, c.b)
    }
  }
  for (let i = 0; i < 144; i++) {
    strip(i, -half, half, 0x555e66)
    if (i % 12 < 6) strip(i, -0.06, 0.06, 0xffe8aa, 0, 0.02)
    for (const s of [-1, 1]) {
      strip(i, s * half, s * half, 0xbeb7a9, 8.1)
      strip(i, s * 3.22, s * 3.45, 0xf7f1de, 0, 0.02)
      const [x, z, y] = bendPoint(i / 144, s * 3.4)
      if (i % 3 === 0) box(x, y + 0.5, z, 0.09, 1, 0.09, 0x405362)
      strip(i, s * 3.36, s * 3.44, 0x405362, 0, 1)
      strip(i, s * 3.36, s * 3.36, 0x405362, 0.09, 1)
      strip(i, s * 3.44, s * 3.44, 0x405362, 0.09, 1)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(
    geometry,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  mesh.receiveShadow = true
  scene.add(mesh)
}
