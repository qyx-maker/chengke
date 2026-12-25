import { roomRegistry } from './rooms.js'
import { gateLift, atGateLift } from './entrance.js'
import { movingSteps, beltSpeed } from './escalator.js'
import { loadLandmarks } from './assets.js'
import { beltDirection, nearLift, hall, bridge } from './dining.js'
import './style.css'
import { follow } from './systems/CameraSystem.ts'
import { mouseLook } from './systems/MouseLook.js'
import * as T from 'three'
import { campus } from './campus.js'
import { player } from './player.js'
import { roads } from './roads.js'
import { blocks, paths, stepTo, surface, inLibrary, ground, clamp, stops } from './layout.js'

const $ = (s) => document.querySelector(s)
const canvas = $('#game')
let renderer
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true })
} catch (e) {
  $('p').hidden = false
  throw e
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(57, 1, 0.08, 1200)
scene.fog = new T.FogExp2(0xcfe5ee, 0.00215)
const sky = new T.Mesh(
  new T.SphereGeometry(850, 40, 30),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader:
      'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;
    void main(){
      vec3 p=normalize(v);
      vec3 c=mix(vec3(.82,.91,.97),vec3(.065,.42,.93),smoothstep(-.07,.62,p.y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  }),
)
scene.add(sky, new T.HemisphereLight(0xe4f3ff, 0xffeedb, 1.58))
const sun = new T.DirectionalLight(0xffedce, 2.38)
sun.position.set(-165, 225, 102)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -245, right: 245, bottom: -246, top: 246, near: 1, far: 640 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.setScalar(Math.min(4096, renderer.capabilities.maxTextureSize))
sun.shadow.normalBias = 0.095
sun.shadow.bias = -0.00018
scene.add(sun)
const animateBelt = movingSteps(scene)
const walls = campus(scene),
  avatar = player(scene),
  pos = avatar.root.position
loadLandmarks(scene, renderer).catch((error) => {
  $('p').textContent = '地标加载失败，请刷新网页'
  $('p').hidden = false
  console.error(error)
})
const keys = new Set(),
  pins = [],
  ctx = $('#radar canvas').getContext('2d')
let map = false,
  first = false,
  floor = 0,
  speed = 0,
  yaw = 0,
  pitch = 0.12,
  distance = 5.7,
  vy = 0,
  jump = 0,
  elevator = null

const look = mouseLook(canvas, $('#mouse'), (dx, dy) => {
  yaw += dx * 0.003
  pitch = clamp(pitch + dy * 0.003, -1.15, 1.15)
})

export const rooms = roomRegistry(scene)
let cabinY = 0
function warp(i) {
  const [, x, z, angle] = stops[i]
  floor = surface(x, z)
  cabinY = 0
  pos.set(x, floor, z)
  yaw = angle
  avatar.root.rotation.y = -yaw
  jump = vy = 0
  elevator = null
  canvas.style.opacity = '1'
  pitch = i ? 0.025 : -0.015
  distance = 5.7
  setMap(false)
}
function setMap(value, restore = true) {
  speed = 0
  keys.clear()
  if (value && elevator !== null) return
  if (value !== map) look.setMap(value, restore)
  map = value
  document.body.classList.toggle('map', map)
  $('#mode span').textContent = map ? '返回漫游' : '校园鸟瞰'
  scene.fog.density = map ? 0.00083 : 0.00215
  resize()
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.fov = map ? 47 : 57
  camera.updateProjectionMatrix()
  if (!map) return
  const scale = Math.max(1, 1.46 / camera.aspect)
  camera.position.set(0, 343 * scale, 244 * scale)
  camera.lookAt(0, 0, 19)
  camera.updateMatrixWorld()
  stops.forEach(([, , , , x, z], i) => {
    const p = new T.Vector3(x, surface(x, z) + 6, z).project(camera)
    pins[i].style.left = (p.x + 1) * 50 + '%'
    pins[i].style.top = (1 - p.y) * 50 + '%'
  })
}
stops.forEach(([label], i) => {
  const btn = document.createElement('button')
  btn.innerHTML = '<b>0' + (i + 1) + '</b>' + label
  btn.onclick = () => warp(i)
  $('#pins').append(btn)
  pins.push(btn)
})
function toggleView() {
  if (map) return
  first = !first
  $('#view span').textContent = first ? '切换第三人称' : '切换第一人称'
  pitch = clamp(pitch, -0.55, 0.75)
}
$('#view').onclick = toggleView
window.onresize = resize
$('#mode').onclick = () => setMap(!map)
$('#radar').onclick = () => setMap(true)
$('#reset').onclick = () => warp(0)
window.onblur = () => {
  speed = 0
  keys.clear()
}
window.onkeydown = (e) => {
  if (e.code === 'Space') e.preventDefault()
  if (e.repeat) return
  keys.add(e.code)
  if (e.code === 'KeyV') toggleView()
  if (e.code === 'KeyH') document.body.classList.toggle('clean')
  if (e.code === 'KeyM') setMap(!map)
  if (e.code === 'Escape') {
    if (!map) look.pause()
    setMap(false, false)
  }
  if (!map && elevator === null && e.code === 'KeyE') {
    if (atGateLift(pos.x, pos.z)) {
      elevator = { gate: true, target: floor < 5 ? gateLift.high : gateLift.low }
    } else if (nearLift(pos.x, pos.z) && floor < 16) {
      elevator = { gate: false, target: floor < 12 ? 14 : 10 }
    } else {
      const door = rooms.nearby(pos)
      if (door) rooms.interact(door)
    }
    if (elevator) jump = vy = speed = 0
  }
  if (e.code === 'KeyR') warp(0)
  if (/^Digit[1-7]$/.test(e.code)) warp(Number(e.code.slice(-1)) - 1)
  if (!map && e.code === 'Space' && jump === 0) vy = 6.5
}
window.onkeyup = (e) => keys.delete(e.code)
canvas.onwheel = (e) => {
  if (first || map) return
  distance = clamp(distance + e.deltaY * 0.008, 3, 12)
}

function radar() {
  ctx.fillStyle = '#466b59'
  ctx.fillRect(0, 0, 360, 360)
  ctx.save()
  ctx.translate(180, 180)
  ctx.scale(1.64, 1.64)
  ctx.translate(-pos.x, -pos.z)
  function rect(x, z, w, d, c) {
    ctx.fillStyle = c
    ctx.fillRect(x - w / 2, z - d / 2, w, d)
  }
  rect(0, 3, 380, 288, '#82a58a')
  ctx.lineWidth = 7
  ctx.strokeStyle = '#56636c'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const line of roads) {
    ctx.beginPath()
    for (const [x, z] of line) ctx.lineTo(x, z)
    ctx.stroke()
  }
  for (const [x, z, w, d] of paths) rect(x, z, w, d, '#eee6d4')
  rect(0, 131, 15, 3, '#565f65')
  rect(0, 110, 10, 28, '#68904c')
  rect(124, 124, 128, 72, '#c57458')
  rect(124, 124, 112, 56, '#609758')
  for (const [, , x, z, w, d] of blocks) {
    rect(x, z, w + 2, d + 2, '#4a5963')
    rect(x, z, w, d, '#b9c3c7')
  }
  for (const [, , , , x, z] of stops) {
    ctx.fillStyle = '#ffdf43'
    ctx.beginPath()
    ctx.arc(x, z, 3.7, 0, 7)
    ctx.fill()
  }
  ctx.restore()
  ctx.save()
  ctx.translate(180, 180)
  ctx.rotate(yaw)
  ctx.beginPath()
  ctx.moveTo(0, -24)
  ctx.lineTo(17, 18)
  ctx.lineTo(0, 11)
  ctx.lineTo(-17, 18)
  ctx.closePath()
  ctx.strokeStyle = '#122b44'
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.fillStyle = '#ffdf43'
  ctx.fill()
  ctx.restore()
  ctx.fillStyle = '#102132'
  ctx.beginPath()
  ctx.arc(180, 24, 21, 0, 7)
  ctx.fill()
  ctx.fillStyle = 'white'
  ctx.font = 'bold 24px Arial'
  ctx.fillText('↑', 170, 33)
}
const held = (key) => Number(keys.has(key))
function walk(dt) {
  look.update(dt)
  yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 2.2
  const forward = held('KeyW') - held('KeyS') + held('ArrowUp') - held('ArrowDown')
  const right = held('KeyD') - held('KeyA')
  const angle = yaw + Math.atan2(right, forward)
  const goal = forward || right ? (held('ShiftLeft') || held('ShiftRight') ? 6 : 1.65) : 0
  speed += clamp(goal - speed, -22 * dt, 12 * dt)
  const heading = goal ? angle : -avatar.root.rotation.y
  if (!elevator && Math.abs(pos.x - gateLift.x) < 3 && Math.abs(pos.z - gateLift.z) < 7) cabinY = floor
  if (elevator !== null) {
    floor += clamp(elevator.target - floor, -2.5 * dt, 2.5 * dt)
    speed = jump = vy = 0
    if (Math.abs(elevator.target - floor) < 0.001) {
      floor = elevator.target
      elevator = null
    }
  }
  if (elevator?.gate || atGateLift(pos.x, pos.z)) cabinY = floor
  scene.userData.moveCabin(cabinY)
  animateBelt(dt)
  const belt = jump === 0 ? -beltDirection(pos.x, pos.z, floor) * beltSpeed : 0
  if ((speed || belt) && elevator === null) {
    const x = pos.x + speed * dt * Math.sin(heading),
      z = pos.z - (speed * Math.cos(heading) + belt) * dt
    const across = stepTo(x, pos.z, floor, walls)
    if (across !== null) {
      pos.x = x
      floor = across
    }
    const along = stepTo(pos.x, z, floor, walls)
    if (along !== null) {
      pos.z = z
      floor = along
    }
    const delta = -heading - avatar.root.rotation.y
    avatar.root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 16)
  }
  vy -= 17 * dt
  jump = Math.max(0, jump + vy * dt)
  if (!jump) vy = 0
  const inside =
    atGateLift(pos.x, pos.z) ||
    inLibrary(pos.x, pos.z) ||
    (floor < 17 && (hall(pos.x, pos.z) || bridge(pos.x, pos.z)))
  // Hide the transition through the slab inside the lift car.
  canvas.style.opacity =
    !elevator || elevator.gate ? '1' : String(Math.max(0, 1 - Math.min(floor - 10, 14 - floor) * 2))
  const prompt =
    elevator !== null
      ? '电梯运行中'
      : atGateLift(pos.x, pos.z)
        ? 'E  玻璃电梯 · ' + (floor < 5 ? '上行至校内' : '下行至校门')
        : rooms.nearby(pos)
          ? 'E  开门'
          : nearLift(pos.x, pos.z) && floor < 16
            ? 'E  乘电梯到' + (floor < 12 ? '二层' : '一层')
            : belt
              ? '上行扶梯'
              : ''
  if ($('#action').textContent !== prompt) $('#action').textContent = prompt
  if (inside && jump > 0.95) {
    jump = 0.95
    vy = 0
  }
  pos.y = floor + jump
  avatar.animate(dt, speed, jump, floor)
  avatar.root.visible = follow(
    camera,
    pos,
    yaw,
    pitch,
    inside ? Math.min(distance, 4.8) : distance,
    first,
    walls,
    elevator?.gate ? () => floor : surface,
    inside,
  )
  radar()
}
function locationName(x, z, height) {
  if (height === 14 && x >= -86 && x <= -70 && z >= 27.4 && z <= 37) return '二层 · 乘凉平台'
  if (height === 14 && Math.hypot(x + 54, z - 31) < 5) return '二层 · 大提琴'
  if (height === 14 && x >= -42 && x <= -24 && z >= 10 && z <= 34) return '二层 · 风车路'
  if (atGateLift(x, z)) return '校门 · 玻璃电梯'
  if (x < -34.5 && z > 96 && z <= 142) return '正门左侧 · 进校坡道'
  if (x >= -106 && x <= -86 && z > 5 && z <= 96) return '图书馆左侧 · 校园路'
  if (x >= -153 && x <= -107 && z >= -28 && z <= 43) return '学术报告厅'
  if (z > 131 && x > -35 && x < 35) return '校门外'
  if (z > 96 && x >= -34.5 && x < 35) return x < -29 ? '玻璃电梯 · 步道' : '校门 · 大阶梯'
  if (height > 10 && height < 14 && x >= 0 && x <= 8.8 && z >= 54 && z <= 66) return '商业街 · 上行梯'
  if (height < 12 && x >= -16 && x <= 17 && z >= 47 && z <= 82) return '一层 · 商业街'
  if (height === 14 && x >= -16.5 && x <= 25 && z >= 75 && z <= 81.5) return '二层 · 图书馆—食堂连廊'
  if (x >= 10 && x <= 36 && z >= 80 && z <= 85 && height === 18) return '三层 · 观景平台'
  if (height === 14 && x >= 0 && x < 11 && z >= 44 && z <= 54) return '二层 · 商业街上方平台'
  if (height < 12 && x > 17 && x < 36 && z >= 37 && z <= 76) return '一层 · 食堂架空层'
  if (z >= -40 && z <= 30.5 && x >= -11.5 && x < 7 && height > 18) return '敬慎楼 · 弯道'
  if (z < 36) {
    if (x < -105) return z > -32 ? '一层 · 学术报告厅' : x > -146 ? '一层 · 厚德楼' : '一层 · 博学楼'
    if (x < -86) return '下层道路'
    if (x >= 7 || z < -40 || (x >= -10 && z <= 8)) {
      const near = blocks.find(
        ([, name, cx, cz, w, d]) =>
          /^(敬雅|敬慎|教师公寓)/.test(name) &&
          Math.abs(x - cx) < w / 2 + 6 &&
          Math.abs(z - cz) < d / 2 + 6,
      )
      return (x >= 7 ? '四层 · ' : '三层 · ') + (near?.[1] ?? '宿舍路')
    }
    if (z < 9) return '二层 · 求是楼'
  }
  if (x >= 11 && x <= 25 && z >= 37 && z <= 61 && height >= 13.99 && height < 17.9)
    return '二层 · 汇百味'
  if (x >= 7 && x <= 25 && z >= 36 && z <= 85 && height >= 17.9)
    return height > 21.9 ? '四层 · 宿舍通道' : '三层 · 北山苑平台'

  if (x >= 35 && z >= 94) return x < 59 ? '篮球场' : '田径场'
  if (x >= 64 && x <= 74 && z >= 36 && z <= 74) return '食堂与艺体中心之间'
  if (hall(x, z)) {
    if (height < 12) return x < 64 ? '架空层 · 超市与快递站' : '艺体中心 · 架空层'
    return x < 64 ? (height >= 18 ? '三层 · 北山苑' : '二层 · 汇百味') : '艺体中心 · 二层'
  }
  if (x >= -16 && x < 25 && z >= 37 && z <= 82) return height < 12 ? '一层 · 商业街' : '二层 · 连廊'
  if (x < -86 && x > -106 && z > 4 && z < 38) return '下层道路'
  if (x < -16 && x >= -86 && z > 10 && z <= 42.5) return '国际大楼 · 庭院'
  if (inLibrary(x, z)) return '图书馆 · ' + (1 + Math.round((height - 14) / 4)) + 'F'

  const dist = ([, , , , a, b]) => Math.hypot(a - x, b - z)
  return stops.reduce((a, b) => (dist(a) < dist(b) ? a : b))[0]
}
warp(0)
let last = performance.now()
renderer.setAnimationLoop((now) => {
  const dt = clamp((now - last) * 0.001, 0, 0.05)
  last = now
  if (!map) walk(dt)
  else avatar.root.visible = true
  avatar.shadow.visible = avatar.root.visible
  const label = map ? '全校鸟瞰' : locationName(pos.x, pos.z, floor)
  if ($('#location').textContent !== label) $('#location').textContent = label
  sky.position.copy(camera.position)
  renderer.render(scene, camera)
})
