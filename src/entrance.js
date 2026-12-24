import * as T from 'three'

export const gateLift = { x: -31.6, z: 119.5, low: 0, high: 10 }
export const atGateLift = (x, z) => Math.abs(x - gateLift.x) < 1.63 && Math.abs(z - gateLift.z) < 1.64
export function gateFloor(x, z, last) {
  if (x < -34.5 || x > -29 || z < 96 || z >= 124) return null
  if (atGateLift(x, z)) return last >= 5 ? 10 : 0
  return z < gateLift.z ? 10 : 0
}

export function entrance({ scene, box, sign, walls }) {
  const dark = 0x254050,
    silver = 0x9caeb3,
    white = 0xfff9e9,
    red = 0xa62928
  const solid = (x, y, z, w, h, d, color) => {
    box(x, y, z, w, h, d, color)
    walls.push([x, z, w, d, y - h / 2, y + h / 2])
  }
  // The central retractable fence stays closed. Pedestrians enter beside the booth.
  for (const [a, b] of [
    [-14, -7.3],
    [7.3, 20],
  ]) {
    for (let x = a; x < b; x += 0.17) box(x, 0.89, 130.5, 0.042, 1.74, 0.05, dark)
    for (const y of [0.16, 1.69]) box((a + b) / 2, y, 130.5, b - a, 0.08, 0.09, dark)
    walls.push([(a + b) / 2, 130.5, b - a, 0.15])
  }
  for (const x of [-27, 27]) walls.push([x, 131, 14, 5.2])
  solid(-11.9, 1.44, 134, 3.2, 2.88, 2.4, 0x406278)
  for (const x of [-13.5, -10.3]) for (const z of [132.8, 135.2]) box(x, 1.5, z, 0.12, 3, 0.12, dark)
  for (const y of [0.15, 0.86, 2.8]) box(-11.9, y, 134, 3.32, 0.25, 2.55, red)
  box(-11.9, 3.1, 134, 3.65, 0.45, 2.9, dark)
  sign('校园安保', -11.9, 3.09, 135.47, 2.45, 0.43, 'white')
  for (const x of [-20, -18, -16, -14]) {
    solid(x, 0.5, 131, 0.36, 1, 2.15, silver)
    box(x, 1, 131, 0.39, 0.14, 2.18, dark)
    for (const s of [-1, 1]) {
      box(x, 0.86, 131 + s * 1.09, 0.25, 0.08, 0.045, 0x40efab)
      box(x, 1.16, 131 + s * 0.76, 0.24, 0.29, 0.15, dark)
    }
  }
  for (const x of [-19, -17, -15])
    for (const z of [129.5, 133, 136]) {
      for (const s of [-1, 1]) box(x + s * 0.15, 0.038, z, 0.09, 0.025, 0.43, 0xe5b34c, s * 0.8)
    }
  for (const x of [-19.85, -14.15]) box(x, 1.56, 131, 0.14, 3.1, 0.14, dark)
  box(-17, 3.18, 131, 6.1, 0.38, 3.8, white)
  box(-17, 2.84, 132.8, 5.82, 0.5, 0.15, dark)
  sign('人 行 通 道', -17, 2.85, 132.89, 3, 0.42, 'white')
  box(-24, 0.02, 126.2, 18, 0.04, 3.5, 0x9c9b91)
  // Glass traction lift with opposite doors opening onto the path and upper walkway.
  const { x, z } = gateLift
  const glazing = new T.MeshPhongMaterial({
    color: 0x8fcfde,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const pane = (px, py, pz, w, h, d) => {
    const obj = new T.Mesh(new T.BoxGeometry(w, h, d), glazing)
    obj.position.set(px, py, pz)
    scene.add(obj)
  }
  for (const side of [-1, 1]) {
    const sx = x + side * 2.15
    walls.push([sx, z, 0.16, 4.6, 0, 14])
    pane(sx, 7, z, 0.05, 14, 4.3)
    for (const end of [-1, 1]) box(sx, 7, z + end * 2.2, 0.22, 14, 0.22, dark)
    for (const y of [3.4, 6.7, 10, 13.65]) box(sx, y, z, 0.12, 0.14, 4.4, silver)
    for (const y of [0, 10]) box(sx, y + 1.5, z, 0.16, 3, 0.18, silver)
    box(x + side * 0.32, 13.9, z, 0.24, 0.25, 0.72, dark)
    // Leave the lower front and upper rear open.
    const doorZ = z + side * 2.2
    const base = side === 1 ? 3.35 : 0
    pane(x, base + 5, doorZ, 4.24, 10, 0.05)
    walls.push([x, doorZ, 4.3, 0.08, base, base + 10])
    for (let i = 0; i < 4; i++) box(x, base + i * 3.32, doorZ, 4.3, 0.13, 0.16, dark)
    const y = side === 1 ? 3.1 : 13.1
    box(x, y, doorZ, 4.42, 0.58, 0.22, dark)
    sign(
      side === 1 ? '上行  ·  校园' : '下行  ·  校门',
      x,
      y,
      doorZ + side * 0.13,
      3.3,
      0.48,
      'white',
      side === 1 ? 0 : Math.PI,
    )
  }
  box(x, 14, z, 4.85, 0.45, 5, white)
  box(x, 9.82, 106.65, 4.4, 0.36, 21.3, white)
  box(x, 0.01, 123, 4.4, 0.03, 3.4, 0x9c9b91)
  for (const side of [-1, 1]) {
    const sx = x + side * 2.1
    box(sx, 10.98, 106.65, 0.095, 0.1, 21.3, dark)
    for (let i = 0; i <= 21; i++) box(sx, 10.5, 96 + i, 0.065, 1, 0.065, dark)
    for (const p of [100, 107, 114]) box(sx, 4.8, p, 0.33, 9.62, 0.33, silver)
    walls.push([sx, 106.65, 0.1, 21.3])
  }
  const car = new T.Group()
  const piece = (dx, h, dz, w, dy, d, tint) => {
    const obj = new T.Mesh(new T.BoxGeometry(w, dy, d), new T.MeshLambertMaterial({ color: tint }))
    obj.position.set(dx, h, dz)
    car.add(obj)
    return obj
  }
  piece(0, -0.08, 0, 4, 0.18, 4.25, 0x56636a)
  piece(0, 2.94, 0, 4, 0.15, 4.25, white)
  const cables = []
  for (const s of [-1, 1]) {
    const windowPane = new T.Mesh(new T.BoxGeometry(0.025, 2.84, 4), glazing)
    windowPane.position.set(s * 1.94, 1.45, 0)
    car.add(windowPane)
    piece(s * 1.88, 1, 0, 0.08, 0.08, 4, silver)
    for (const end of [-1, 1]) piece(s * 1.9, 1.45, end * 2, 0.09, 2.9, 0.09, dark)
    cables.push(piece(s * 0.32, 0, 0, 0.05, 1, 0.05, dark))
  }
  car.position.set(x, 0, z)
  scene.add(car)
  return (y) => {
    car.position.y = y
    for (const cable of cables) {
      cable.scale.y = 13.9 - y - 3
      cable.position.y = 3 + cable.scale.y / 2
    }
  }
}
