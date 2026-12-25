import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { campus } from '../src/campus.js'
import { player } from '../src/player.js'
import { ground, stepTo, canWalk, blocks, stops } from '../src/layout.js'

// Headless geometry tests. Only the Canvas2D lettering and track paint are stubbed.
const context = new Proxy({}, { get: () => () => {} })
globalThis.document = { createElement: () => ({ getContext: () => context }) }
const scene = new T.Scene()
const walls = campus(scene)
test('all seven spawn points and both stairways are accessible', () => {
  for (const [label, x, z] of stops) assert.ok(canWalk(x, z, walls), label)
  for (const x of [-9.5, 9.5]) {
    for (let z = 127; z >= 86; z -= 0.25) assert.ok(canWalk(x, z, walls), x + ',' + z)
  }
  assert.equal(ground(124), 0)
  assert.equal(ground(110), 5)
  assert.equal(ground(96), 10)
})
test('school blocks, central planter and boundaries stop movement', () => {
  for (const [type, , x, z] of blocks) {
    assert.equal(canWalk(x, z, walls), ['library', 'food', 'gym'].includes(type))
  }
  assert.ok(!canWalk(-47, 77.5, walls))
  for (const [x, z] of [
    [200, 0],
    [0, 110],
    [0, 131],
    [0, -150],
  ])
    assert.ok(!canWalk(x, z, walls))
})
test('all landmarks reachable from gate on a two-metre grid', () => {
  const queue = [[-17, 155]],
    seen = new Set()
  for (const [x, z] of queue) {
    for (const [a, b] of [
      [x - 2, z],
      [x + 2, z],
      [x, z - 2],
      [x, z + 2],
    ]) {
      const key = a + ',' + b
      if (seen.has(key) || !canWalk(a, b, walls) || !canWalk((a + x) / 2, (b + z) / 2, walls)) continue
      seen.add(key)
      queue.push([a, b])
    }
  }
  for (const [name, x, z] of stops)
    assert.ok(
      queue.some(([a, b]) => Math.hypot(a - x, b - z) < 2),
      name,
    )
})
test('scene and animated player have finite transforms', () => {
  const avatar = player(scene)
  avatar.animate(0.016, 10, 0.2, 0)
  scene.updateMatrixWorld(true)
  scene.traverse((o) => {
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
    if (o.isInstancedMesh) assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  })
})

test('enter left of security booth and reach both gate stairs and the glass lift', () => {
  for (const x of [-9.5, 9.5]) {
    const route = [
      [-17, 155],
      [-17, 126],
      [x, 126],
      [x, 88, 10],
    ]
    travel(route, 0)
    travel(route.reverse(), 10)
  }
  travel(
    [
      [-17, 155],
      [-17, 126],
      [-31.6, 126],
      [-31.6, 119.5, 0],
    ],
    0,
  )
  travel(
    [
      [-31.6, 119.5],
      [-31.6, 90, 10],
    ],
    10,
  )
  assert.equal(stepTo(12, 130.5, 0, walls), null)
  assert.equal(stepTo(-12, 134, 0, walls), null)
})
test('upper courtyard wraps the library and connects to the gallery', () => {
  const path = [
    [-28, 81],
    [-82, 81, 14],
    [-82, 40.5],
    [-14, 40.5],
    [-14, 77],
    [0, 77, 14],
  ]
  travel(path, 10)
  travel(path.reverse(), 14)
})

function travel(route, floor) {
  let [x, z] = route[0]
  for (const [a, b, expected] of route.slice(1)) {
    const count = Math.ceil(Math.hypot(a - x, b - z) * 5)
    const dx = (a - x) / count,
      dz = (b - z) / count
    for (let i = 0; i < count; i++) {
      x += dx
      z += dz
      floor = stepTo(x, z, floor, walls)
      assert.notEqual(floor, null, 'blocked ' + x + ',' + z)
    }
    if (expected !== undefined)
      assert.ok(Math.abs(floor - expected) < 0.01, [a, b, floor, expected].join(','))
  }
}
test('library entrance, switchback ascent and descent', () => {
  const up = [
    [-47, 31, 14],
    [-47, 52, 14],
    [-59, 52, 14],
    [-59, 57, 14],
    [-35, 57, 18],
    [-35, 65, 18],
    [-59, 65, 22],
  ]
  travel(up, 14)
  travel(up.reverse(), 22)
  assert.equal(stepTo(-47, 60, 18, walls), null)
})
test('garden steps and gate to food court and track', () => {
  const road = [
    [-47, 31, 14],
    [-47, 23, 14],
    [-101, 23, 10],
  ]
  travel(road, 14)
  travel(road.reverse(), 10)
  travel(
    [
      [9.5, 127],
      [9.5, 88, 10],
      [69, 88],
      [69, 81],
      [69, 124, 10],
    ],
    0,
  )
  assert.equal(stepTo(35, 135, 0, walls), null)
})
test('shared stair and escalator access the same upper gallery over the shops', () => {
  for (const x of [3, 7.8]) {
    const path = [
      [x, 76, 10],
      [x, 52, 14],
      [12, 52, 14],

      [28, 52, 14],
    ]
    travel(path, 10)
    travel(path.reverse(), 14)
  }
  travel(
    [
      [0, 87],
      [0, 41, 10],
      [-12, 41, 10],
      [-12, 70, 10],
    ],
    10,
  )
  travel(
    [
      [0, 41],
      [-13, 41, 14],
      [-13, 77, 14],
      [0, 77, 14],
      [10, 78, 14],
    ],
    14,
  )
})
test('under the dining room, pass through the ground floor and reach the internal stairs', () => {
  const path = [
    [42, 80, 10],
    [42, 69, 10],
    [45, 69, 10],
    [45, 65, 10],
    [45, 74, 10],
    [56, 74, 10],
    [56, 50, 14],
  ]
  travel(path, 10)
  travel(path.reverse(), 14)
  assert.equal(stepTo(42, 46, 10, walls), null)
  assert.equal(stepTo(42, 46, 14, walls), 14)
})
test('three flights reach two distinct dining doors then the dorm road', () => {
  const path = [
    [3, 76],
    [3, 52, 14],
    [12, 52],

    [28, 52, 14],
    [16, 52],
    [16, 74, 18],
    [22, 74],
    [22, 64],
    [28, 64, 18],
    [31, 64],
    [31, 83, 18],
    [31, 64],
    [22, 64],
    [22, 39, 22],
    [22, 27, 22],
    [124, 27],
    [124, -30, 22],
  ]
  travel(path, 10)
  travel(path.reverse(), 22)
  travel(
    [
      [69, 82],
      [69, 53, 14],
      [61, 53, 14],
      [69, 53],
      [81, 53, 14],
      [69, 53],
      [69, 27, 22],
    ],
    10,
  )
})
test('library to U courtyard, across road to men’s halls, down to lower classrooms', () => {
  const path = [
    [-47, 31],
    [-47, 23],
    [-43, 23],
    [-43, 8],
    [-47, 8],
    [-47, -13, 14],
    [-47, 11],
    [-12, 11],
    [-12, -35],
    [-48, -35],
    [-48, -91, 18],
    [-48, -35, 14],
    [-113, -35, 11],
    [-113, -48, 10],
    [-113, -44.5],
    [-126, -44.5],
    [-126, -42],
    [-146, -42],
    [-146, -37, 10],
    [-146, -95, 10],
  ]
  travel(path, 14)
  travel(path.reverse(), 10)
  travel(
    [
      [124, 27],
      [83, 27],
      [83, -62],
      [9, -62],
      [-13, -62, 18],
    ],
    22,
  )
})
import { surface } from '../src/layout.js'

test('steps next to the facade have level rest stops alongside the belts', () => {
  for (const offset of [-1, 0, 1]) {
    assert.equal(surface(3, 60 + offset), 12)
    assert.equal(surface(7.8, 60 + offset), 12 - offset / 3)
    assert.equal(surface(16, 66 + offset, 16), 16)
    assert.equal(surface(22, 55 + offset, 20), 20)
    assert.equal(surface(56, 64 + offset), 12)
    assert.equal(surface(69, 64 + offset), 12)
    assert.equal(surface(-47 + offset, 57, 16), 16)
    assert.equal(surface(-47 + offset, 65, 20), 20)
    assert.equal(surface(-91 + offset, 23), 12)
  }
})
test('the right approach to the combined stair is open and the library side stays planted', () => {
  travel(
    [
      [10, 77],
      [10, 43, 10],
    ],
    10,
  )
  for (const z of [48, 60, 72]) assert.equal(canWalk(-5.2, z, walls), false)
})

import { drive } from '../src/approach.js'
test('curved gate drive connects the lower plaza to the crosswalk without a height discontinuity', () => {
  const path = [
    [-10, 145, 0],
    [-43, 145, 0],
  ]
  for (let z = 142; z >= 96; z--) path.push([drive(z).x, z, drive(z).height])
  path.push([-99, 88, 10])
  travel(path, 0)
  travel(path.reverse(), 10)
})

import { entrances, roomRegistry } from '../src/rooms.js'
import { beltDirection } from '../src/dining.js'
test('room extensions bind only near the correct floor and can be removed', () => {
  const rooms = roomRegistry(scene)
  for (const door of entrances) {
    const { id, x, y, z } = door
    const pos = { x, y, z: z + (id === 'library.main' ? -2 : 2) }
    if (id.startsWith('dining.')) {
      pos.x -= 2
      pos.z = z
    }
    assert.equal(stepTo(pos.x, pos.z, y, walls), y, id)
    const remove = rooms.register(id, (context) => context.door.id)
    assert.equal(rooms.interact(rooms.nearby(pos)), id)
    assert.equal(rooms.nearby({ ...pos, y: y + 4 }), undefined)
    remove()
    assert.equal(rooms.nearby(pos), undefined)
  }
})
test('alternating escalators carry the player to the next landing', () => {
  for (const [x, z, y, d] of [
    [7.8, 66, 10, -1],
    [11, 60, 14, 1],
    [18.5, 61, 18, -1],
  ]) {
    let floor = y
    for (let i = 1; i < 120; i++) {
      const at = z + (i * d) / 10
      floor = stepTo(x, at, floor, walls)
      assert.equal(beltDirection(x, at, floor), d)
    }
    assert.equal(stepTo(x, z + d * 12.1, floor, walls), y + 4)
  }
})

test('both merchants, restaurant entrance and the gallery share a clear second-floor path', () => {
  const path = [
    [28, 52],
    [16, 52],
    [16, 40, 14],
    [0, 40, 14],
    [-12, 40, 14],
  ]
  travel(path, 14)
  travel(path.reverse(), 14)
})
test('dining doors match the photo tiers and dormitories use confirmed names', () => {
  assert.deepEqual(
    entrances.filter((d) => d.kind === 'dining').map((d) => [d.x, d.y, d.z]),
    [
      [18, 14, 52],
      [25, 18, 64],
    ],
  )
  assert.deepEqual(
    blocks.filter((b) => b[0] === 'dorm').map((b) => b[1]),
    ['敬雅楼1栋', '敬雅楼2栋', '敬雅楼3栋', '敬慎楼1栋', '敬慎楼2栋', '敬慎楼3栋', '敬慎楼4栋'],
  )
})

import { streetShops } from '../src/dining.js'
test('commercial street stays below Huibaiwei and turns into the parcel and supermarket aisle', () => {
  assert.deepEqual(
    streetShops.map((s) => s[1]),
    ['蜜雪冰城', '绝味鸭脖', '茶百道', '电脑维修'],
  )
  const route = [
    [10, 81],
    [10, 78],
    [10, 73.5, 10],
    [10, 66.5, 10],
    [10, 59.5, 10],
    [10, 52.5, 10],
    [10, 48],
    [23, 48, 10],
    [23, 67, 10],
    [33, 67, 10],
    [33, 52, 10],
    [42, 52, 10],
    [56, 52, 10],
  ]
  travel(route, 10)
  travel(route.reverse(), 10)
  for (const [z] of streetShops) assert.equal(stepTo(11.5, z, 10, walls), null)
  assert.equal(stepTo(17, 48, 14, walls), 14)
  assert.equal(stepTo(17, 48, 10, walls), 10)
})

test('gate-side bridge connects the library to Huibaiwei above a separate street', () => {
  const upper = [
    [-47, 40.5],
    [-13, 40.5],
    [-13, 78],
    [0, 78, 14],
    [20, 78],
    [20, 54],
    [16, 54],
    [16, 52],
    [28, 52, 14],
  ]
  travel(upper, 14)
  travel(upper.reverse(), 14)
  travel(
    [
      [0, 92],
      [0, 78, 10],
      [0, 60, 10],
      [0, 45, 10],
    ],
    10,
  )
  assert.equal(stepTo(0, 75, 14, walls), null)
  assert.equal(surface(0, 60, 14), 10)
})

import { bendPoint } from '../src/bend.js'
test('removed courtyard flights leave both marked areas flat', () => {
  for (let z = 31; z <= 40; z += 0.5)
    for (let x = -11; x <= 6; x += 0.5) assert.equal(surface(x, z, 14), 14)
  for (let z = 26; z < 31; z += 0.5) assert.equal(surface(-9.5, z, 14), 14)
  for (let z = 67; z < 75; z++) assert.equal(surface(4.5, z, 14), 10)
})
test('the upper dining exit still reaches the gentle bend', () => {
  const path = [
    [22, 27],
    [10, 27],
    ...Array.from({ length: 25 }, (_, i) => bendPoint(i / 24).slice(0, 2)),
    [-8, -42, 18],
  ]
  travel(path, 22)
  travel(path.reverse(), 18)
  travel(
    [
      [-35, 35],
      [-13, 35, 14],
      [-13, 25, 14],
    ],
    14,
  )
  for (let i = 1; i <= 100; i++) {
    const [x, z, y] = bendPoint(i / 100),
      [a, b, h] = bendPoint((i - 1) / 100)
    assert.ok(y <= h && h - y <= 0.081 * Math.hypot(x - a, z - b))
  }
})

test('left entrance continues to the library flank and auditorium rest landing', () => {
  const approach = [
    [-17, 155],
    [-43, 155],
    [-43, 143],
  ]
  for (let z = 142; z >= 96; z--) approach.push([drive(z).x, z, drive(z).height])
  const hall = [...approach, [-101, 40, 10], [-130, 40], [-130, 29, 12], [-130, 18, 14]]
  travel(hall, 0)
  travel(hall.reverse(), 14)
  const library = [
    [-101, 40],
    [-101, 23],
    [-96, 23],
    [-82, 23, 14],
    [-47, 23, 14],
  ]
  travel(library, 10)
  travel(library.reverse(), 14)
  for (const z of [28, 29, 30]) assert.equal(surface(-130, z), 12)
})

test('both pinwheel walks connect the commercial landing, cello, Qiushi and shaded overlook', () => {
  for (const x of [-39, -27]) {
    const path = [
      [3, 76],
      [3, 52, 14],
      [12, 52],
      [12, 40.5],
      [-14, 40.5],
      [x, 40.5],
      [x, 9, 14],
      [-47, 9],
      [-47, -13, 14],
    ]
    travel(path, 10)
    travel(path.reverse(), 14)
  }
  const cross = [
    [-14, 40],
    [-14, 23],
    [-83, 23],
    [-83, 32],
    [-85, 32, 14],
  ]
  travel(cross, 14)
  travel(cross.reverse(), 14)
  assert.equal(stepTo(-54, 31, 14, walls), null)
})

import { roads } from '../src/roads.js'
test('every modelled road centre line can be walked in both directions', () => {
  const failures = []
  for (const route of roads)
    for (const path of [route, [...route].reverse()]) {
      try {
        travel(path, path[0][2])
      } catch (e) {
        failures.push([path[0], e.message])
      }
    }
  assert.deepEqual(failures, [])
})
test('parallel approaches to both dining doors and the commercial stair remain clear', () => {
  for (const z of [-2, -1, 0, 1, 2]) {
    travel(
      [
        [14, 52 + z],
        [30, 52 + z, 14],
      ],
      14,
    )
    travel(
      [
        [21, 64 + z],
        [30, 64 + z, 18],
      ],
      18,
    )
    travel(
      [
        [3.8 + z, 70],
        [3.8 + z, 51, 14],
      ],
      10,
    )
  }
  travel(
    [
      [-12, 76.6],
      [10, 76.6, 10],
    ],
    10,
  )
  travel(
    [
      [-47, 40],
      [-47, 8, 14],
    ],
    14,
  )
})

test('continuous perimeter from the library side around the auditorium and back through the dorms', () => {
  const loop = [
    [-101, 88],
    [-101, 48],
    [-123, 48],
    [-148, 35],
    [-160, 23],
    [-160, -37],
    [-184, -37],
    [-184, -120],
    [-174, -131],
    [-86, -131, 18],
    [-10, -131],
    [41, -131, 22],
    [44, -131],
    [117, -51],
    [117, 27],
    [22, 27, 22],
    [22, 74, 18],
    [15, 74],
    [15, 52, 14],
    [3, 52],
    [3, 88, 10],
    [-101, 88, 10],
  ]
  travel(loop, 10)
  travel(loop.reverse(), 10)
})
