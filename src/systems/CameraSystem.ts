type Point = { x: number; y: number; z: number }
type Camera = {
  position: { set(x: number, y: number, z: number): unknown }
  lookAt(x: number, y: number, z: number): void
}

export function follow(
  camera: Camera,
  pos: Point,
  yaw: number,
  pitch: number,
  distance: number,
  first: boolean,
  walls: number[][],
  ground: (x: number, z: number, y: number) => number,
  inside: boolean,
) {
  const dx = -Math.sin(yaw) * Math.cos(pitch)
  const dz = Math.cos(yaw) * Math.cos(pitch)
  const dy = Math.sin(pitch)
  if (first) {
    const eye = pos.y + 1.65
    camera.position.set(pos.x, eye, pos.z)
    camera.lookAt(pos.x - dx, eye - dy, pos.z - dz)
    return false
  }
  const target = pos.y + 1.53
  let r = distance
  for (let t = 0.18; t < distance; t += 0.16) {
    const x = pos.x + dx * t,
      z = pos.z + dz * t
    if (
      ground(x, z, pos.y) > target + dy * t - 0.25 ||
      walls.some(
        ([cx, cz, w, d, low = -Infinity, high = Infinity]) =>
          target + dy * t >= low &&
          target + dy * t < high &&
          Math.abs(cx - x) < w / 2 + 0.16 &&
          Math.abs(cz - z) < d / 2 + 0.16,
      )
    ) {
      r = Math.max(0.14, t - 0.17)
      break
    }
  }
  const z = pos.z + dz * r
  camera.position.set(
    pos.x + dx * r,
    Math.max(
      ground(pos.x + dx * r, z, pos.y) + 0.35,
      target + (inside ? Math.min(dy * r, 0.88) : dy * r),
    ),
    z,
  )
  camera.lookAt(pos.x, target, pos.z)
  return r > 1.25
}
