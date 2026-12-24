// Distance along a two-flight stair, measured from its lower landing.
export const landingLength = 2.4
export function rise(distance, length, height = 4) {
  const flight = (length - landingLength) / 2
  const climbed =
    Math.min(flight, Math.max(0, distance)) +
    Math.max(0, Math.min(flight, distance - flight - landingLength))
  return (climbed * height) / (2 * flight)
}

// The mesh and walking surface share the same endpoints and landing length.
export function stair(
  box,
  {
    x,
    y,
    z,
    length,
    width,
    height = 4,
    axis = 'z',
    direction = -1,
    rails = [-1, 1],
    tread = 0xe7e2d8,
    trim = 0x525f66,
  },
) {
  const flight = (length - landingLength) / 2
  const count = Math.round(height / 0.33)
  const run = flight / count
  const part = (s, h, side, w, thick, len, color, tilt = 0) => {
    if (axis === 'z')
      box(x + side, y + h, z + direction * s, w, thick, len, color, 0, -tilt * direction)
    else box(x + direction * s, y + h, z + side, len, thick, w, color, 0, 0, tilt * direction)
  }
  for (const start of [0, flight + landingLength]) {
    for (let i = 0; i < count; i++) {
      const s = start + (i + 0.5) * run
      const top = rise(s, length, height)
      part(s, top - 0.16, 0, width, 0.32, run + 0.001, tread)
      part(s - run / 2 + 0.026, top + 0.004, 0, width, 0.012, 0.048, 0x9d988c)
    }
  }
  part(length / 2, height / 2 - 0.16, 0, width, 0.32, landingLength, tread)
  for (const side of rails) {
    const offset = side * (width / 2 - 0.065)
    for (const [a, b] of [
      [0, flight],
      [flight, flight + landingLength],
      [flight + landingLength, length],
    ]) {
      const dh = rise(b, length, height) - rise(a, length, height)
      const len = Math.hypot(b - a, dh),
        tilt = Math.atan2(dh, b - a),
        s = (a + b) / 2
      for (const h of [-0.13, 0.5, 0.99])
        part(
          s,
          rise(s, length, height) + h,
          offset,
          0.1,
          h < 0 ? 0.38 : 0.07,
          len,
          h < 0 ? tread : trim,
          tilt,
        )
      const posts = Math.ceil((b - a) / 1.35)
      for (let i = 0; i < posts; i++) {
        const t = a + ((b - a) * i) / posts
        part(t, rise(t, length, height) + 0.45, offset, 0.055, 1.08, 0.055, trim)
      }
    }
    part(length, height + 0.46, offset, 0.055, 1.06, 0.055, trim)
  }
}
