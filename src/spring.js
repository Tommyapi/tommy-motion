// Damped harmonic oscillator, solved in closed form.
// Position goes from 0 (start) to 1 (target). Mass/stiffness/damping use the
// same units as Motion, React Spring, Material and SwiftUI (mass 1 by default).

const TWO_PI = Math.PI * 2;

/**
 * Convert a perceptual spring (duration + bounce) into physical parameters.
 * This is the model SwiftUI uses (WWDC23 "Animate with springs"):
 *   stiffness = (2π / duration)^2, damping = 4π (1 - bounce) / duration, mass = 1.
 * bounce 0 = critically damped, 0.3 = noticeable overshoot, < 0 = overdamped.
 * @param {{duration:number, bounce?:number}} opts duration in seconds
 */
export function fromDurationBounce({ duration, bounce = 0 }) {
  if (!(duration > 0)) throw new RangeError('duration must be > 0 (seconds)');
  if (bounce >= 1 || bounce <= -1) throw new RangeError('bounce must be in (-1, 1)');
  const stiffness = (TWO_PI / duration) ** 2;
  const dampingRatio = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce);
  const damping = 4 * Math.PI * dampingRatio / duration;
  return { stiffness, damping, mass: 1 };
}

/** Inverse of fromDurationBounce (perceptual duration, not settle time). */
export function toDurationBounce({ stiffness, damping, mass = 1 }) {
  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const duration = TWO_PI / omega0;
  const bounce = zeta <= 1 ? 1 - zeta : 1 / zeta - 1;
  return { duration, bounce };
}

export function dampingRatio({ stiffness, damping, mass = 1 }) {
  return damping / (2 * Math.sqrt(stiffness * mass));
}

/**
 * Build a function p(t) (t in seconds) for a spring from 0 to 1.
 * @param {{stiffness:number, damping:number, mass?:number, velocity?:number}} s
 *   velocity: initial velocity in "progress units per second" (1 = full distance per second)
 */
export function springFn({ stiffness, damping, mass = 1, velocity = 0 }) {
  if (!(stiffness > 0) || !(mass > 0) || !(damping >= 0)) {
    throw new RangeError('stiffness and mass must be > 0, damping >= 0');
  }
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  // displacement d = 1 - p ; d(0) = 1 ; d'(0) = -velocity
  const d0 = 1;
  const v0 = -velocity;
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const b = (zeta * w0 * d0 + v0) / wd;
    return (t) => 1 - Math.exp(-zeta * w0 * t) * (d0 * Math.cos(wd * t) + b * Math.sin(wd * t));
  }
  if (zeta === 1) {
    return (t) => 1 - Math.exp(-w0 * t) * (d0 + (v0 + w0 * d0) * t);
  }
  const s = Math.sqrt(zeta * zeta - 1);
  const r1 = -w0 * (zeta - s);
  const r2 = -w0 * (zeta + s);
  const A = (v0 - r2 * d0) / (r1 - r2);
  const B = d0 - A;
  return (t) => 1 - (A * Math.exp(r1 * t) + B * Math.exp(r2 * t));
}

/**
 * Time (seconds) after which the spring stays within `epsilon` of the target.
 * Scans at 1 ms resolution up to `maxSeconds`.
 */
export function settleTime(spring, { epsilon = 0.001, maxSeconds = 10 } = {}) {
  const p = springFn(spring);
  const step = 0.001;
  let last = 0;
  for (let t = 0; t <= maxSeconds; t += step) {
    if (Math.abs(1 - p(t)) > epsilon) last = t;
  }
  return Math.min(maxSeconds, last + step);
}

/** Largest overshoot past the target, as a fraction of the distance (0 = none). */
export function overshoot(spring, { maxSeconds = 10 } = {}) {
  const p = springFn(spring);
  let max = 1;
  for (let t = 0; t <= maxSeconds; t += 0.001) max = Math.max(max, p(t));
  return max - 1;
}

function rdp(points, tolerance) {
  // Ramer-Douglas-Peucker on [x, y] points. Uses vertical error (what the
  // browser actually interpolates), not perpendicular distance, so steep
  // segments at the start of a spring stay accurate.
  if (points.length < 3) return points;
  const [x1, y1] = points[0];
  const [x2, y2] = points[points.length - 1];
  const dx = x2 - x1 || 1;
  let maxDist = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const dist = Math.abs(y - (y1 + ((y2 - y1) * (x - x1)) / dx));
    if (dist > maxDist) { maxDist = dist; index = i; }
  }
  if (maxDist <= tolerance) return [points[0], points[points.length - 1]];
  const left = rdp(points.slice(0, index + 1), tolerance);
  const right = rdp(points.slice(index), tolerance);
  return left.slice(0, -1).concat(right);
}

const fmt = (n, digits) => {
  const s = n.toFixed(digits);
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
};

/**
 * Turn a spring into a CSS `linear()` easing plus the duration to pair it with.
 * @returns {{easing:string, duration:number, durationMs:number, points:number}}
 */
export function springToLinear(spring, { tolerance = 0.002, samples = 400, epsilon = 0.001 } = {}) {
  const duration = settleTime(spring, { epsilon });
  const p = springFn(spring);
  const raw = [];
  for (let i = 0; i <= samples; i++) {
    const x = i / samples;
    raw.push([x, i === samples ? 1 : p(x * duration)]);
  }
  const pts = rdp(raw, tolerance);
  const parts = pts.map(([x, y], i) => {
    if (i === 0) return fmt(y, 4);
    if (i === pts.length - 1) return fmt(y, 4);
    return `${fmt(y, 4)} ${fmt(x * 100, 2)}%`;
  });
  return {
    easing: `linear(${parts.join(', ')})`,
    duration,
    durationMs: Math.round(duration * 1000),
    points: pts.length,
  };
}

/** Evaluate a cubic-bezier(x1,y1,x2,y2) easing at progress x (0..1). */
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dsx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-7) return sy(t);
      const d = dsx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
