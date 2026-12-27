/* The lamp "catching" when the page first loads. [seconds, brightness] */
const KEYS: [number, number][] = [
  [0, 0.03],
  [0.5, 0.03],
  [0.55, 0.45],
  [0.65, 0.04],
  [1.05, 0.04],
  [1.1, 0.7],
  [1.22, 0.12],
  [1.75, 0.12],
  [1.8, 0.9],
  [1.9, 0.45],
  [2.6, 1],
]; // kept under three flashes a second, which is safer for light-sensitive visitors

let elapsed = 0; // module level: plays once per page load, not on every remount

export function lampPower(delta: number): number {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 1;
  // capped, so a slow first frame (shader compiling) cannot skip the animation
  elapsed += Math.min(delta, 1 / 30);
  const next = KEYS.findIndex(([time]) => time > elapsed);
  if (next === -1) return 1;
  const [t0, p0] = KEYS[Math.max(next - 1, 0)];
  const [t1, p1] = KEYS[next];
  return p0 + (p1 - p0) * ((elapsed - t0) / (t1 - t0 || 1));
}
