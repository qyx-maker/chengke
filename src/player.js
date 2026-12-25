import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function player(scene) {
  const root = new T.Group(),
    body = new T.Group()
  root.scale.setScalar(0.86)
  scene.add(root)
  root.add(body)
  const navy = 0x19243b,
    blue = 0x1759ca,
    white = 0xfff6de,
    hair = 0x2c2330,
    skin = 0xe59d70
  function part(parent, color, x, y, z, w, h, d, r = 0.03) {
    const mesh = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, r),
      new T.MeshStandardMaterial({ color }),
    )
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  part(body, blue, 0, 1.13, 0, 0.54, 0.68, 0.34, 0.1)
  part(body, navy, 0, 0.84, 0, 0.52, 0.085, 0.36)
  part(body, skin, 0, 1.66, -0.02, 0.38, 0.42, 0.38, 0.114)
  part(body, hair, 0, 1.82, 0, 0.44, 0.26, 0.44, 0.1)
  part(body, hair, 0, 1.7, 0.11, 0.423, 0.26, 0.23, 0.08)
  for (let i = -2; i <= 2; i++)
    part(body, hair, i * 0.086, 1.78, -0.19, 0.12, 0.14 + 0.06 * Math.cos(i * 2), 0.12).rotation.z =
      -0.35
  part(body, white, 0, 1.456, 0.05, 0.49, 0.16, 0.44, 0.08)
  part(body, navy, 0, 1.16, 0.237, 0.408, 0.55, 0.216, 0.08)
  part(body, 0x36455d, 0, 1.041, 0.343, 0.35, 0.23, 0.082)
  part(body, 0xf79329, 0, 1.284, 0.349, 0.145, 0.086, 0.017)
  const limbs = []
  for (const s of [-1, 1]) {
    part(body, skin, s * 0.195, 1.647, 0, 0.064, 0.114, 0.09)
    part(body, navy, s * 0.089, 1.67, -0.21, 0.033, 0.052, 0.019)
    part(body, navy, s * 0.194, 1.342, 0, 0.075, 0.28, 0.416)
    const leg = new T.Group(),
      arm = new T.Group()
    body.add(leg, arm)
    leg.position.set(s * 0.135, 0.82, 0)
    arm.position.set(s * 0.337, 1.365, 0)
    part(leg, navy, 0, -0.337, 0, 0.231, 0.717, 0.25, 0.06)
    part(leg, white, 0, -0.725, -0.055, 0.226, 0.18, 0.363, 0.06)
    part(leg, blue, 0, -0.732, 0.114, 0.22, 0.054, 0.029)
    part(arm, blue, 0, -0.228, 0, 0.19, 0.604, 0.245, 0.09)
    part(arm, white, 0, -0.145, 0, 0.196, 0.085, 0.25)
    part(arm, white, 0, -0.498, 0, 0.177, 0.068, 0.211)
    part(arm, skin, 0, -0.574, 0, 0.152, 0.182, 0.18, 0.065)
    limbs.push({ leg, arm, s })
  }
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.48, 24),
    new T.MeshBasicMaterial({ color: 0x172034, opacity: 0.34, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  let phase = 0
  return {
    root,
    shadow,
    animate(dt, speed, jump, floor) {
      phase += dt * (speed > 5 ? 13 : 9)
      body.position.y = speed
        ? Math.abs(Math.sin(phase)) * 0.056
        : Math.sin(performance.now() * 0.003) * 0.009
      for (const { leg, arm, s } of limbs) {
        leg.rotation.x = s * (jump ? 0.46 : speed ? Math.sin(phase) * (speed > 5 ? 0.87 : 0.56) : 0)
        arm.rotation.x = -leg.rotation.x * 0.84
      }
      shadow.position.set(root.position.x, floor + 0.11, root.position.z)
      shadow.rotation.x = -Math.PI / 2 + (root.position.z > 96 && floor > 0 && floor < 10 ? 0.343 : 0)
      shadow.material.opacity = 0.35 - jump * 0.16
    },
  }
}
