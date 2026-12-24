import { courtyard } from './courtyard.js'
import { entrances } from './rooms.js'
import { entrance } from './entrance.js'
import { approach } from './approach.js'
import { planting, pavingMaterial } from './finishes.js'
import { district } from './district.js'
import { dining } from './dining.js'
import { terraces } from './terraces.js'
import { library } from './library.js'
import * as T from 'three'
import { blocks, ground, walks, surface, districtHeight } from './layout.js'

export function campus(scene) {
  const walls = [],
    batches = new Map(),
    dummy = new T.Object3D()
  const cube = new T.BoxGeometry(),
    crown = new T.DodecahedronGeometry(0.5, 0)
  const peak = new T.IcosahedronGeometry(0.5, 1),
    post = new T.CylinderGeometry(0.38, 0.5, 1, 8)
  let seed = 312
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function shape(geo, x, y, z, w, h, d, color, angle = 0, tilt = 0, roll = 0) {
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(tilt, angle, roll)
    dummy.updateMatrix()
    if (!batches.has(geo)) batches.set(geo, [])
    batches.get(geo).push([dummy.matrix.clone(), new T.Color(color)])
  }
  let baseOffset = 0
  const box = (x, y, z, ...a) => shape(cube, x, y + baseOffset, z, ...a)
  const stone = 0xfff4dc,
    white = 0xfffdf0,
    metal = 0x304456,
    rust = 0xdd6826
  const lawn = 0x86b65c,
    paving = 0xd1ccc0
  function sign(str, x, y, z, w, h, color = '#273647', angle = 0, font = 'sans-serif') {
    const c = document.createElement('canvas')
    c.width = 1536
    c.height = Math.round((1536 * h) / w)
    const ctx = c.getContext('2d')
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '900 ' + Math.floor(c.height * 0.85) + 'px ' + font
    ctx.fillText(str, 768, c.height * 0.54, 1510)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    )
    mesh.position.set(x, y + baseOffset, z)
    mesh.rotation.y = angle
    scene.add(mesh)
    return mesh
  }
  const foliage = new T.IcosahedronGeometry(0.5, 1)
  const points = foliage.attributes.position
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i)
    const r = 1 + 0.18 * Math.sin(x * 33 + y * 24 + z * 14)
    points.setXYZ(i, x * r, y * r, z * r)
  }
  foliage.computeVertexNormals()
  function tree(x, z, size = 1) {
    const y = surface(x, z),
      h = (5 + random() * 2.3) * size
    shape(post, x, y + h * 0.31, z, 0.37, h * 0.62, 0.37, 0x664938)
    const colors = random() > 0.86 ? [0x846039, 0xa87937, 0xc99c47] : [0x294e39, 0x476d40, 0x678441]
    shape(post, x, y + 0.46, z, 0.38, 0.92, 0.38, 0xd3ccbb)
    for (let i = 0; i < 10; i++) {
      const angle = i * 2.4,
        r = i < 7 ? 0.22 : 0.11
      const dx = Math.cos(angle) * r,
        dz = Math.sin(angle) * r
      const width = h * (0.29 + random() * 0.23)
      shape(
        foliage,
        x + dx * h,
        y + h * (0.62 + 0.22 * (i / 10) + random() * 0.12),
        z + dz * h,
        width,
        width * 1.05,
        width,
        colors[i < 4 ? 0 : i < 8 ? 1 : 2],
        angle,
        random(),
      )
      if (i % 3 === 0)
        shape(
          post,
          x + dx * h * 0.42,
          y + h * 0.49,
          z + dz * h * 0.42,
          0.13,
          h * 0.44,
          0.13,
          0x594735,
          -angle,
          0,
          -0.54,
        )
    }
    walls.push([x, z, 0.37, 0.37])
  }
  function lamp(x, z) {
    const y = ground(z)
    shape(post, x, y + 2.6, z, 0.16, 5.2, 0.16, metal)
    box(x, y + 5.2, z, 0.16, 0.14, 2.3, metal)
    for (const s of [-1, 1]) box(x, y + 5.12, z + s, 0.41, 0.16, 0.75, white)
    box(x + 0.47, y + 3.55, z, 0.79, 2.14, 0.07, 0x1567ac)
    box(x + 0.47, y + 2.6, z, 0.8, 0.22, 0.08, 0xffbe38)
    sign('C K', x + 0.47, y + 4.12, z + 0.04, 0.73, 0.35, 'white')
    walls.push([x, z, 0.2, 0.2])
  }
  // Distant ridges and skyline
  for (let i = 0; i < 100; i++) {
    const t = i * 2.4,
      r = 325 + random() * 160
    shape(
      peak,
      Math.cos(t) * r,
      -16,
      Math.sin(t) * r,
      180 + random() * 160,
      90 + random() * 135,
      220,
      i % 2 ? 0x65978c : 0x759fab,
      t,
    )
  }
  for (let i = 0; i < 54; i++) {
    const x = i * 10 - 270,
      h = 25 + random() * 57,
      z = -210 - random() * 42
    box(x, h / 2, z, 17, h, 21, 0xb6bfc1)
    box(x, h, z, 12, 5, 14, 0x84959f)
    for (let j = 6; j < h; j += 4) box(x, j, z + 10.6, 14, 1.5, 0.2, 0x798d99)
  }
  box(0, -2, 0, 600, 3.9, 510, lawn)
  district({ scene, box, tree, shape, crown, random, walls })
  approach({ scene, box, shape, crown, random })
  const moveCabin = entrance({ scene, box, sign, walls })
  scene.userData.moveCabin = moveCabin
  courtyard({ box, tree, walls, shape, crown, random })
  terraces({ box, walls })
  baseOffset = 4
  library({ box, sign, walls })
  baseOffset = 0
  box(0, -0.13, 137, 386, 0.26, 26, paving)
  for (let x = -70; x <= 70; x += 2) box(x, 0.004, 137, 0.022, 0.009, 26, 0xa6a29b)
  for (let z = 124; z < 150; z += 1.2) box(0, 0.005, z, 140, 0.012, 0.02, 0xa6a29b)
  for (const s of [-1, 1]) {
    for (const x of [6.8, 7.2, 19, 24]) box(s * x, 0.013, 137, 0.18, 0.025, 26, 0x7a8081)
    if (s > 0) box(s * 32, 4.88, 110, 6, 10, 28, 0x759c51)
    for (let i = 0; i < (s < 0 ? 18 : 1); i++)
      if ((s > 0 || i > 0) && Math.abs(32 + i * 9 - 99) > 7) tree(s * (32 + i * 9), 96, 1.45)

    for (let i = 0; i < 23; i++) tree(s * 188, i * 10 - 138, 1.3)
  }
  for (let i = 0; i < 48; i++) tree(i * 8 - 189, -140, 1.4)
  // Main stair and garden terraces
  for (let i = 0; i < 56; i++) {
    const h = ground(124 - (i + 1) * 0.5)
    box(0, h / 2 - 0.015, 123.75 - i * 0.5, 58, h, 0.505, i % 14 >= 12 ? 0xfaf5e9 : 0xb9b6ae)
    const landing = i % 14 >= 12
    box(0, h - 0.1, 124 - i * 0.5, 58, 0.175, 0.019, landing ? 0xe4dfd4 : 0x878681)
    for (const side of [-1, 1]) {
      if (!landing) box(15 * side, h - 0.008, 123.94 - i * 0.5, 19.5, 0.014, 0.08, 0xe7e4da)
      box(20.5 * side, h - 0.008, 123.75 - i * 0.5, 1.1, 0.015, 0.5, landing ? 0xe9e4d9 : 0x807d73)
    }
  }
  for (let i = 0; i < 4; i++) {
    const z = 120.5 - i * 7,
      h = 2.5 * i
    for (const x of [0, -27, 27]) {
      const w = x ? 4 : 9.8
      box(x, h + 1.54, z, w, 0.55, 7.5, x ? 0x658741 : 0x4a342e, 0, Math.atan(2.5 / 7))
      for (let j = 0; j < 30; j++) {
        const dz = random() * 6.7 - 3.35
        shape(
          crown,
          x + (random() - 0.5) * (w - 0.5),
          h + 1.85 - (dz * 2.5) / 7,
          z + dz,
          0.7,
          0.42,
          0.78,
          x ? 0x69893e : 0x633d38,
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const x of [5.08, 24.9]) {
      box(s * x, 5.24, 110, 0.28, 0.44, 29.73, stone, 0, Math.atan(10 / 28))
      box(s * x, 6, 110, 0.085, 0.085, 29.73, metal, 0, Math.atan(10 / 28))
      for (let j = 0; j <= 14; j++)
        box(s * x, ground(124 - j * 2) + 0.56, 124 - j * 2, 0.07, 0.91, 0.07, metal)
    }
    // The twin gatehouses are a single Blender asset, aligned to the stone.
    if (s < 0) continue
    for (let i = 0; i < 4; i++) {
      const z = 120.5 - 7 * i
      for (const x of [29.7, 32.7]) {
        const h = 2.5 * (i + 1)
        box(x * s, h / 2, z, 3, h, 7, 0x817969)
        box(x * s, h + 0.1, z, 3, 0.25, 7, i % 2 ? 0x658242 : 0x754c37)
        for (let j = 0; j < 12; j++)
          shape(crown, x * s + random() * 2 - 1, h + 0.42, z + random() * 6 - 3, 1, 0.78, 1, 0x52733a)
      }
    }
  }
  sign('重庆城市科技学院', 0, 1.59, 131.87, 13, 1.63, '#a62017', 0, '"Kaiti SC",serif')

  box(0, 0.32, 132.64, 14.5, 0.64, 1, 0x538038)
  for (let i = 0; i < 120; i++)
    shape(
      crown,
      random() * 14 - 7,
      0.68 + random() * 0.13,
      132.4 + random() * 0.7,
      0.22,
      0.24,
      0.23,
      i % 2 ? 0xff9131 : 0xe94529,
    )
  walls.push([0, 131.6, 14.8, 3.2])
  ;['创新', '求是', '博学', '厚德'].forEach((word, i) => {
    const label = sign(word, 0, 2.5 * i + 2.19, 120.5 - 7 * i, 6, 2.5, '#a2bd56')
    label.rotation.x = -Math.atan(7 / 2.5)
  })
  for (const [x, z, w, d] of walks) {
    baseOffset = surface(x, z) - 10
    box(x, 10.012, z, w, 0.024, d, 0xb4a48f)
    for (const side of [-1, 1]) {
      const alongX = w > d
      box(
        x + (alongX ? 0 : (side * w) / 2),
        10.025,
        z + (alongX ? (side * d) / 2 : 0),
        alongX ? w : 0.13,
        0.035,
        alongX ? 0.13 : d,
        0x756e63,
      )
    }
  }
  baseOffset = 0
  // Roads, crossings and planted courts
  // The perimeter street is outside the walking boundary.
  box(0, -0.02, 172, 440, 0.045, 17, 0x616971)
  for (let x = -215; x < 220; x += 7) box(x, 0.015, 172, 3, 0.025, 0.14, white)
  box(0, -0.045, 156, 70, 0.09, 18, paving)
  for (const z of [88]) {
    const width = 380,
      center = width / 2 - 190
    box(center, 10.015, z, width, 0.03, 8, 0x59636b)
    for (let x = -186; x < width - 190; x += 6) box(x, 10.036, z, 3, 0.01, 0.12, white)
    for (const s of [-1, 1]) box(center, 10.04, z + s * 3.8, width, 0.02, 0.12, white)
  }
  for (const x of [-184, 180]) {
    box(x, 10.055, 62, 7, 0.025, 52, 0x59636b)
    for (let z = 38; z < 88; z += 6) box(x, 10.073, z, 0.12, 0.01, 3, white)
  }
  for (const z of [88]) {
    for (const x of [-82, -47, -23, -12, 0, 12, 34, 108])
      for (let i = -4; i <= 4; i++) box(x, 10.06, z + i * 0.8, 4, 0.02, 0.43, white)
    for (let x = -173; x < 181; x += 19) {
      if (x > 30 || Math.abs(x) < 26) continue
      tree(x, z + 5.7)
      if (x % 2) lamp(x + 3, z - 5.5)
    }
  }
  // Planters leave the sight line to the central arcade clear.
  for (const s of [-1, 1]) {
    if (s < 0)
      for (const z of [48, 60, 72]) {
        const x = s * 5.2
        box(x, 10.22, z, 3.4, 0.44, 6.4, stone)
        box(x, 10.52, z, 3.15, 0.37, 6.1, 0x4b6c35)
        tree(x, z, 0.96)
        walls.push([x, z, 3.4, 6.4])
      }
  }
  planting({ box, tree, shape, crown, random, walls, sign })
  function building([type, name, x, z, w, d, n]) {
    baseOffset = districtHeight(x, z) - 10
    const dorm = type === 'dorm',
      school = type === 'class'
    const step = dorm ? 3.25 : 4.05,
      H = n * step
    walls.push([x, z, w, d])
    box(x, 10 + H / 2, z, w - 0.6, H, d - 0.6, 0x344e60)
    for (let i = 0; i < n; i++) {
      const y = 10 + i * step
      const inset = 0.48
      box(x, y + 0.59, z, w + inset, 1.18, d + inset, white)
      for (const s of [-1, 1]) {
        for (const side of [true, false]) {
          const length = side ? w : d,
            count = Math.floor(length / 3.2),
            unit = length / count
          function panel(off, dy, width, height, depth, extra, col) {
            box(
              x + (side ? off : s * (w / 2 + extra)),
              y + dy,
              z + (side ? s * (d / 2 + extra) : off),
              side ? width : depth,
              height,
              side ? depth : width,
              col,
            )
          }
          if (dorm && length < 25) {
            const shaft = length * 0.155
            panel(0, step / 2, length + 0.38, step, 0.25, 0.34, 0xe2ded3)
            panel(shaft, step / 2, 1.67, step, 0.1, 0.53, 0x243846)
            panel(shaft, step / 2, 1.4, step - 0.38, 0.045, 0.6, 0x496577)
            panel(shaft, step / 2, 0.075, step, 0.08, 0.65, metal)
            if (i < 3) panel(-length * 0.26, 1.5, 3, 2.9, 0.11, 0.54, 0x364957)
            continue
          }
          for (let k = 0; k < count; k++) {
            const off = (k + 0.5) * unit - length / 2
            panel(
              off,
              (step + 1.15) / 2,
              unit - 0.16,
              step - 1.26,
              0.09,
              -0.2,
              [0x44657a, 0x50768d, 0x314c63, 0x64869a][Math.floor(random() * 4)],
            )
            panel(off, step - 0.27, unit, 0.42, 0.11, -0.13, 0x253c51)
            panel(
              off + unit / 2,
              step / 2,
              school ? 0.53 : 0.17,
              step,
              0.42,
              0,
              i === 0 || school || dorm ? stone : metal,
            )
            if (dorm && side === w > d) {
              panel(off, 1.46, unit, 0.09, 0.1, 0.22, metal)
              panel(off, 1.25, 0.1, 0.45, 0.1, 0.22, metal)
              panel(off - unit * 0.29, 1.65, 0.8, 0.55, 0.43, 0xffffff)
            }
          }
          if (dorm) panel(0, 0.12, length + inset, 0.2, 0.23, inset / 2, 0xced2ce)
        }
      }
    }
    box(x, 10 + H, z, w + 1, 0.96, d + 1, stone)
    box(x, 10 + H + 0.51, z, w - 1, 0.12, d - 1, school ? 0x7b9c58 : 0xabb6b6)
    box(x, 11.6 + H, z, w * 0.27, 2.5, d * 0.36, 0x788591)
    for (const s of [-1, 1]) {
      const front = z + s * (d / 2 + 0.55)
      if (name === '学术报告厅' && s === 1) {
        box(x, 16.3, front, w, 12.7, 1.1, stone)
        box(x, 16.2, front + 0.6, 36, 10.6, 0.42, rust)
        box(x, 16.2, front + 0.92, 22, 10.6, 0.32, 0x2d4859)
        for (let i = -10; i <= 10; i += 2) box(x + i, 16.2, front + 1.12, 0.12, 10.6, 0.17, metal)
        box(x, 14.1, front + 1.2, 22, 0.15, 0.17, metal)
        for (const [i, ch] of Array.from(name).entries())
          sign(ch, x - 19.5, 20 - i * 1.62, front + 0.59, 1.32, 1.32, '#394654')
        continue
      }
      if (school && name.startsWith('求是楼')) {
        if (s < 0 || w > 35) continue
        box(x, 22, front, w - 0.8, 15, 0.8, stone)
        box(x + 1.8, 22, front + 0.42, w - 5.5, 11, 0.2, 0x746f69)
        for (const h of [18.4, 22, 25.6]) {
          box(x - 2, h, front + 0.55, 2.1, 2.5, 0.12, 0x2b404e)
          box(x - 2, h, front + 0.65, 0.07, 2.5, 0.06, stone)
          box(x - 2, h + 0.48, front + 0.65, 2.1, 0.08, 0.06, stone)
        }
        const inner = x < -47 ? x + 8.4 : x - 8.4
        for (const a of [-1, 1]) {
          box(inner, 22, 3 + a * 2.45, 0.85, 11, 0.46, rust)
          box(inner, 22 + a * 5.3, 3, 0.85, 0.5, 5.3, rust)
        }
        for (const [j, ch] of Array.from('求是楼').entries())
          sign(ch, x - w / 2 + 1.6, 26 - j * 1.6, front + 0.43, 1.25, 1.25, '#293744')
        continue
      }
      if (dorm && w < 25) {
        for (const [j, ch] of Array.from(name).entries())
          sign(
            ch,
            x - 3.9 * s,
            10 + H - 6 - j * 2.05,
            front + s * 0.11,
            1.7,
            1.7,
            '#394654',
            s > 0 ? 0 : Math.PI,
          )
        continue
      }
      box(x - w * 0.31, 10 + H / 2, front, w * 0.19, H, 0.9, stone)
      box(x, 14.35, front, 12, 0.7, 4, rust)
      for (const a of [-1, 1]) box(x + a * 5.7, 12.14, front, 0.6, 4.28, 1, rust)
      const width = Math.min(w * 0.61, 16)
      box(x, 9.7 + H, front, width, 2.5, 0.62, stone)
      sign(name, x, 9.7 + H, front + s * 0.33, width * 0.92, 2.14, '#253947', s > 0 ? 0 : Math.PI)
      if (school && w > 23) {
        for (const a of [-1, 1]) {
          box(x + w * 0.21, 22 + a * 5, front, 11, 0.72, 0.88, rust)
          box(x + w * 0.21 + a * 5.18, 22, front, 0.64, 10, 0.88, rust)
        }
      }
    }
  }
  blocks.filter(([type]) => ['class', 'dorm'].includes(type)).forEach(building)
  baseOffset = 0
  // Closed facade markers share their positions with the optional room handlers.
  for (const { id, x, y, z, kind } of entrances) {
    if (kind !== 'dorm' && kind !== 'classroom') continue
    const side = 1
    const front = z + side * 0.87
    const name = blocks.find(
      ([, , cx, cz, w, d]) => Math.abs(x - cx) < w / 2 && Math.abs(z - cz) === d / 2,
    )?.[1]
    box(x, y + 1.6, front, 6, 3.2, 0.38, metal)
    for (const j of [-1, 1]) {
      box(x + j * 1.04, y + 1.37, front + side * 0.21, 2, 2.72, 0.06, 0x536e7e)
      box(x + j * 0.19, y + 1.32, front + side * 0.29, 0.055, 0.7, 0.06, white)
    }
    box(x, y + 3.37, front + side * 0.64, 7.1, 0.62, 1.9, rust)
    sign(name ?? id, x, y + 3.36, front + side * 1.61, 4.4, 0.55, 'white', side === 1 ? 0 : Math.PI)
    walls.push([x, front, 6, 0.4])
  }
  dining({ box, sign, walls })
  // Stadium: concentric track lanes drawn onto one surface.
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1152
  const ctx = canvas.getContext('2d')
  ctx.scale(16, 16)
  ctx.fillStyle = '#329d83'
  ctx.fillRect(0, 0, 128, 72)
  ctx.fillStyle = '#bc5341'
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 0.092
  for (let i = 0; i <= 7; i++) {
    ctx.beginPath()
    ctx.roundRect(1 + i, 1 + i, 126 - i * 2, 70 - i * 2, 35 - i)
    if (i === 7) ctx.fillStyle = '#53a153'
    ctx.fill()
    ctx.stroke()
  }
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#519744' : '#65ad4c'
    ctx.fillRect(22 + 6 * i, 13, 6, 46)
  }
  ctx.lineWidth = 0.19
  ctx.strokeRect(22, 13, 84, 46)
  ctx.strokeRect(64, 13, 0, 46)
  ctx.beginPath()
  ctx.arc(64, 36, 7, 0, 7)
  ctx.stroke()
  for (const s of [-1, 1]) {
    ctx.strokeRect(64 + s * 42, 22, -s * 13, 28)
    ctx.strokeRect(64 + s * 42, 29, -s * 5, 14)
    for (const z of [120, 128]) box(124 + s * 42, 11.3, z, 0.22, 2.6, 0.2, white)
    box(124 + s * 42, 12.6, 124, 0.2, 0.2, 8, white)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  const field = new T.Mesh(new T.PlaneGeometry(128, 72), new T.MeshLambertMaterial({ map: texture }))
  field.rotation.x = -Math.PI / 2
  field.position.set(124, 10.09, 124)
  field.receiveShadow = true
  scene.add(field)
  for (let i = 0; i < 9; i++) {
    box(124, 10.24 + i * 0.25, 86 - i, 77, 0.42, 1, i % 3 ? 0x4087ab : white)
  }
  walls.push([124, 82, 77, 9])
  for (const x of [62, 186])
    for (const z of [94, 160]) {
      shape(post, x, 19, z, 0.55, 18, 0.55, metal)
      box(x, 28, z, 5, 2.5, 0.36, metal)
      for (let k = -2; k <= 2; k++) box(x + k, 28, z + 0.21, 0.8, 2, 0.1, white)
    }

  for (const x of [105, 137]) box(x, 13, 81, 0.35, 6, 0.35, metal)
  box(121, 16, 82, 34, 0.3, 9, white)
  for (const [geo, list] of batches) {
    const mesh = new T.InstancedMesh(
      geo,
      geo === cube ? pavingMaterial() : new T.MeshLambertMaterial(),
      list.length,
    )
    list.forEach(([matrix, col], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, col)
    })
    mesh.castShadow = geo !== peak
    mesh.receiveShadow = true
    scene.add(mesh)
  }
  return walls
}
