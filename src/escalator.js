import * as T from 'three'
import { banks, length } from './food-route.js'
export const beltSpeed = 1.25
export function movingSteps(scene) {
  const pitch = 0.4,
    count = Math.round(length / pitch)
  const group = new T.Group()
  const batch = (width, h, depth, color) => {
    const steps = new T.InstancedMesh(
      new T.BoxGeometry(width, h, depth),
      new T.MeshLambertMaterial({ color }),
      count,
    )
    steps.receiveShadow = true
    group.add(steps)
    return steps
  }
  const treads = batch(1.94, 0.3, pitch, 0x354956)
  const edges = batch(1.91, 0.012, 0.047, 0xfab537)
  const matrix = new T.Matrix4()
  for (let i = 0; i < count; i++) {
    treads.setMatrixAt(i, matrix.makeTranslation(0, (i * 4) / count - 0.1, -pitch * (i + 0.5)))
    edges.setMatrixAt(i, matrix.makeTranslation(0, (i * 4) / count + 0.055, -pitch * i - 0.03))
  }
  const groups = banks.map((b) => {
    const belt = group.clone()
    belt.rotation.y = b.dir === 1 ? Math.PI : 0
    scene.add(belt)
    return belt
  })
  let phase = 0
  return (dt) => {
    phase = (phase + dt * beltSpeed) % pitch
    banks.forEach((b, i) =>
      groups[i].position.set(b.belt, b.y + (4 * phase) / length, b.start + b.dir * phase),
    )
  }
}
