import test from 'node:test'
import assert from 'node:assert/strict'
import { mouseLook } from '../src/systems/MouseLook.js'

function setup() {
  const doc = Object.assign(new EventTarget(), { defaultView: new EventTarget() })
  const canvas = Object.assign(new EventTarget(), { ownerDocument: doc, clientWidth: 800 })
  const moves = []
  const look = mouseLook(canvas, {}, (x, y) => moves.push([x, y]))
  function lock(element) {
    doc.pointerLockElement = element
    doc.dispatchEvent(new Event('pointerlockchange'))
  }
  doc.exitPointerLock = () => lock(null)
  const send = (type, clientX = 400, clientY = 200, movementX = 0, movementY = 0) =>
    canvas.dispatchEvent(
      Object.assign(new Event(type), { clientX, clientY, offsetX: clientX, movementX, movementY }),
    )
  return { doc, canvas, look, moves, send, lock }
}

test('移动鼠标即可转向，跨过菜单或鸟瞰后不累积位移', () => {
  const { look, moves, send } = setup()
  send('mousemove')
  send('mousemove', 450, 170)
  send('mouseleave')
  send('mousemove', 600, 400)
  look.setMap(true)
  send('mousemove', 10, 10)
  look.setMap(false)
  send('mousemove')
  send('mousemove', 370, 220)
  assert.deepEqual(moves, [
    [50, -30],
    [-30, 20],
  ])
})

test('锁定后使用相对位移，鸟瞰返回恢复锁定，浏览器解锁后点击恢复', () => {
  const { doc, canvas, look, moves, send, lock } = setup()
  canvas.requestPointerLock = () => lock(canvas)
  send('click')
  send('mousemove', 400, 200, 35, -15)
  look.setMap(true)
  assert.equal(doc.pointerLockElement, null)
  look.setMap(false)
  assert.equal(doc.pointerLockElement, canvas)
  doc.exitPointerLock()
  send('mousemove')
  send('mousemove', 510, 240)
  send('click')
  send('mousemove', 400, 200, -26, 8)
  look.setMap(true)
  look.setMap(false, false)
  assert.equal(doc.pointerLockElement, null)
  assert.deepEqual(moves, [
    [35, -15],
    [-26, 8],
  ])
})

test('锁定缺失或失败仍能转向，失焦和暂停均停止边缘转动', async () => {
  for (const request of [
    undefined,
    () => {
      throw new Error()
    },
    () => Promise.reject(new Error()),
  ]) {
    const { doc, canvas, look, moves, send } = setup()
    canvas.requestPointerLock = request
    send('click')
    await Promise.resolve()
    send('mousemove', 799, 220)
    look.update(1 / 60)
    doc.defaultView.dispatchEvent(new Event('blur'))
    look.update(1 / 60)
    send('mousemove', 2)
    look.pause()
    look.update(1 / 60)
    send('mousemove')
    assert.deepEqual(moves, [
      [399, 20],
      [12, 0],
    ])
  }
})
