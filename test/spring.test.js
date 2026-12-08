import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  springFn, settleTime, overshoot, springToLinear, fromDurationBounce, toDurationBounce, dampingRatio, cubicBezier,
} from '../src/spring.js';

const close = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} !~ ${b}`);

test('spring starts at 0 and ends at 1', () => {
  for (const s of [
    { stiffness: 100, damping: 10 },
    { stiffness: 400, damping: 40 }, // critically damped (ratio 1)
    { stiffness: 100, damping: 40 }, // overdamped
  ]) {
    const p = springFn(s);
    close(p(0), 0, 1e-9);
    close(p(20), 1, 1e-4);
  }
});

test('critically damped and overdamped springs never overshoot', () => {
  assert.equal(dampingRatio({ stiffness: 400, damping: 40 }), 1);
  assert.ok(overshoot({ stiffness: 400, damping: 40 }) < 1e-9);
  assert.ok(overshoot({ stiffness: 100, damping: 40 }) < 1e-9);
});

test('underdamped overshoot matches the analytic value exp(-pi*z/sqrt(1-z^2))', () => {
  const s = { stiffness: 100, damping: 4 }; // zeta = 0.2
  const z = dampingRatio(s);
  close(z, 0.2, 1e-12);
  close(overshoot(s), Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)), 2e-3);
});

test('the three branches agree near zeta = 1', () => {
  const t = 0.05;
  const crit = springFn({ stiffness: 400, damping: 40 })(t);
  close(springFn({ stiffness: 400, damping: 39.999 })(t), crit, 1e-4);
  close(springFn({ stiffness: 400, damping: 40.001 })(t), crit, 1e-4);
});

test('initial velocity moves the curve forward', () => {
  const base = springFn({ stiffness: 200, damping: 30 })(0.02);
  const fast = springFn({ stiffness: 200, damping: 30, velocity: 5 })(0.02);
  assert.ok(fast > base);
});

test('duration/bounce round-trips and matches the SwiftUI model', () => {
  const s = fromDurationBounce({ duration: 0.5, bounce: 0.3 });
  close(s.stiffness, (2 * Math.PI / 0.5) ** 2, 1e-9);
  close(s.damping, (4 * Math.PI * 0.7) / 0.5, 1e-9);
  const back = toDurationBounce(s);
  close(back.duration, 0.5, 1e-9);
  close(back.bounce, 0.3, 1e-9);
  const over = toDurationBounce(fromDurationBounce({ duration: 0.4, bounce: -0.5 }));
  close(over.bounce, -0.5, 1e-9);
  assert.throws(() => fromDurationBounce({ duration: 0 }), RangeError);
});

test('bounce 0 is critically damped', () => {
  close(dampingRatio(fromDurationBounce({ duration: 0.3, bounce: 0 })), 1, 1e-12);
});

test('settleTime is where the curve stays inside epsilon', () => {
  const s = { stiffness: 170, damping: 26 };
  const T = settleTime(s, { epsilon: 0.001 });
  const p = springFn(s);
  for (let t = T; t < T + 2; t += 0.01) assert.ok(Math.abs(1 - p(t)) <= 0.001 + 1e-9);
  assert.ok(Math.abs(1 - p(T - 0.01)) > 0.0005);
});

test('springToLinear produces a valid, compact CSS linear() that tracks the spring', () => {
  const s = { stiffness: 300, damping: 15 };
  const { easing, durationMs, points } = springToLinear(s);
  assert.match(easing, /^linear\(0, .+, 1\)$/);
  assert.ok(points >= 5 && points < 80, `points=${points}`);
  assert.ok(durationMs > 100 && durationMs < 3000);
  // parse stops and check interpolated value against the real curve
  const stops = easing.slice(7, -1).split(', ').map((part, i, arr) => {
    const [v, pct] = part.split(' ');
    return [pct ? parseFloat(pct) / 100 : i === 0 ? 0 : 1, parseFloat(v)];
  });
  for (let i = 1; i < stops.length; i++) assert.ok(stops[i][0] >= stops[i - 1][0], 'positions must not decrease');
  const at = (x) => {
    for (let i = 1; i < stops.length; i++) {
      if (x <= stops[i][0]) {
        const [x0, y0] = stops[i - 1];
        const [x1, y1] = stops[i];
        return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
      }
    }
    return 1;
  };
  const p = springFn(s);
  for (let x = 0; x <= 1; x += 0.01) close(at(x), p(x * (durationMs / 1000)), 0.012);
});

test('cubicBezier matches known points', () => {
  const linear = cubicBezier(0, 0, 1, 1);
  close(linear(0.37), 0.37, 1e-6);
  const ease = cubicBezier(0.25, 0.1, 0.25, 1);
  close(ease(0.5), 0.8024, 2e-3); // CSS `ease` at 50% time
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
});
