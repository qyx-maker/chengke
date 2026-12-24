import { rise } from './stairs.js'

// Looking from the library, +Z is screen right. The first bank is below the video frame.
export const length = 12
export const banks = [
  { steps: 3, belt: 6, y: 10, start: 66, dir: -1 },
  { steps: 16, belt: 13, y: 14, start: 57, dir: 1 },
  { steps: 22, belt: 19, y: 18, start: 53, dir: -1 },
].map((b) => ({
  ...b,
  length,
  left: Math.min(b.steps - 2, b.belt - 1),
  right: Math.max(b.steps + 2, b.belt + 1),
}))

export function bankHeight(b, x, z) {
  const run = (z - b.start) * b.dir
  return b.y + (Math.abs(x - b.belt) <= 1 ? (4 * run) / b.length : rise(run, b.length))
}
