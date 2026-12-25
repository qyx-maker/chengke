import { rise } from './stairs.js'

// Looking from the library, +Z is screen right. The first bank is below the video frame.
export const length = 12
export const banks = [
  { steps: 3.8, width: 6, belt: 7.8, y: 10, start: 66, dir: -1 },
  { steps: 14.5, width: 5, belt: 11, y: 14, start: 60, dir: 1 },
  { steps: 22, width: 5, belt: 18.5, y: 18, start: 61, dir: -1 },
].map((b) => ({
  ...b,
  length,
  left: Math.min(b.steps - b.width / 2, b.belt - 1),
  right: Math.max(b.steps + b.width / 2, b.belt + 1),
}))

export function bankHeight(b, x, z) {
  const run = (z - b.start) * b.dir
  return b.y + (Math.abs(x - b.belt) <= 1 ? (4 * run) / b.length : rise(run, b.length))
}
