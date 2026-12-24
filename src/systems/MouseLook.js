const hints = {
  free: '移动鼠标转向 · 点击锁定',
  locked: 'Esc 释放鼠标',
  edge: '移动鼠标转向 · 靠边连转',
  paused: '点击画面恢复转向',
}

export function mouseLook(canvas, hint, rotate) {
  const doc = canvas.ownerDocument
  const locked = () => doc.pointerLockElement === canvas
  let mode = 'free'
  let resumeCapture = false
  let previous = null
  let edge = 0

  function reset() {
    previous = null
    edge = 0
  }
  function setMode(next, anchor = null) {
    reset()
    previous = anchor
    mode = next
    hint.textContent = hints[next] ?? ''
  }
  function release(next) {
    setMode(next)
    if (locked()) doc.exitPointerLock()
  }
  function fallback() {
    if (mode === 'free' && !locked()) setMode('edge', previous)
  }
  function capture(event) {
    if (mode === 'map' || locked()) return
    setMode('free', event)
    if (!canvas.requestPointerLock) return fallback()
    try {
      canvas.requestPointerLock()?.catch(fallback)
    } catch {
      fallback()
    }
  }
  canvas.addEventListener('click', capture)
  doc.addEventListener('pointerlockerror', fallback)
  doc.addEventListener('pointerlockchange', () => {
    if (locked()) {
      if (mode === 'map' || mode === 'paused') doc.exitPointerLock()
      else setMode('locked')
    } else if (mode === 'locked') {
      // The browser can consume Escape before the page receives keydown.
      setMode('paused')
    }
  })
  canvas.addEventListener('mouseleave', reset)
  canvas.addEventListener('mousemove', (event) => {
    if (mode === 'paused' || mode === 'map') return
    if (locked()) return rotate(event.movementX, event.movementY)
    if (previous) rotate(event.clientX - previous.clientX, event.clientY - previous.clientY)
    previous = event
    if (mode === 'edge') {
      const x = event.offsetX
      edge = x < 16 ? -1 : x >= canvas.clientWidth - 16 ? 1 : 0
    }
  })
  doc.defaultView.addEventListener('blur', reset)
  setMode('free')
  return {
    pause: () => release('paused'),
    update(dt) {
      if (edge) rotate(edge * 720 * dt, 0)
    },
    setMap(open, restore = true) {
      if (open) {
        resumeCapture = locked() || mode === 'edge'
        release('map')
      } else if (mode === 'map') {
        setMode('free')
        if (restore && resumeCapture) capture()
      }
    },
  }
}
