import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lintText, lintPaths } from '../src/lint.js';

const rules = (text, file = 'a.css') => lintText(text, file).findings.map((f) => f.rule);

test('flags transition: all', () => {
  assert.ok(rules('.a { transition: all 200ms ease-out; }').includes('no-transition-all'));
  assert.ok(!rules('.a { transition: opacity 200ms ease-out; }').includes('no-transition-all'));
});

test('flags layout properties in transitions and keyframes', () => {
  assert.ok(rules('.a { transition: width 200ms ease-out; }').includes('no-layout-animation'));
  assert.ok(rules('@keyframes grow { from { height: 0 } to { height: 100px } }').includes('no-layout-animation'));
  assert.ok(!rules('.a { transition: transform 200ms ease-out, opacity 200ms; }').includes('no-layout-animation'));
  // "border-width" or "line-height" must not be mistaken for width/height
  assert.ok(!rules('.a { transition: border-color 200ms ease-out; }').includes('no-layout-animation'));
});

test('duration: flags slow UI transitions, reads delay correctly', () => {
  assert.ok(rules('.a { transition: transform 800ms ease-out; }').includes('ui-duration-too-long'));
  assert.ok(rules('.a { transition: transform .9s ease-out; }').includes('ui-duration-too-long'));
  // 200ms duration + 600ms delay is fine
  assert.ok(!rules('.a { transition: transform 200ms ease-out 600ms; }').includes('ui-duration-too-long'));
  assert.ok(!rules('.a { transition: transform 200ms cubic-bezier(0.2, 0, 0, 1), opacity 150ms; }').includes('ui-duration-too-long'));
  assert.ok(rules('.a { transition-duration: 150ms, 700ms; }').includes('ui-duration-too-long'));
});

test('ease-in on UI, but not ease-in-out', () => {
  assert.ok(rules('.a { transition: transform 200ms ease-in; }').includes('no-ease-in-entrance'));
  assert.ok(!rules('.a { transition: transform 200ms ease-in-out; }').includes('no-ease-in-entrance'));
  assert.ok(rules("gsap.to(el, { x: 10, ease: 'power2.in' })", 'a.js').includes('no-ease-in-entrance'));
});

test('discrete items in a shorthand are not judged as movement', () => {
  // `visibility 0s linear 200ms` is the usual way to delay hiding; it is not linear motion
  assert.deepEqual(rules('.a { transition: opacity .2s ease, transform .2s ease, visibility 0s linear .2s; }'), []);
  assert.ok(rules('.a { transition: transform 300ms linear; }').includes('linear-ui-easing'));
  assert.ok(rules('.a { transition: transform 300ms ease-out, opacity 300ms ease-in; }').includes('no-ease-in-entrance'));
  assert.ok(!rules('.a { transition: color 150ms ease, filter-x 1ms; }').includes('expensive-property'));
  assert.ok(rules('.a { transition: box-shadow 200ms ease; }').includes('expensive-property'));
});

test('scale(0) entrances', () => {
  assert.ok(rules('.a { transform: scale(0); }').includes('no-scale-from-zero'));
  assert.ok(rules('<motion.div initial={{ scale: 0 }} />', 'a.jsx').includes('no-scale-from-zero'));
  assert.ok(!rules('.a { transform: scale(0.95); }').includes('no-scale-from-zero'));
});

test('will-change abuse', () => {
  assert.ok(rules('.a { will-change: all; }').includes('no-will-change-all'));
  assert.ok(!rules('.a { will-change: transform; }').includes('no-will-change-all'));
});

test('JS durations in seconds and ms', () => {
  assert.ok(rules("animate(el, { x: 100 }, { duration: 0.8 })", 'a.js').includes('ui-duration-too-long'));
  assert.ok(rules("el.animate(kf, { duration: 900 })", 'a.js').includes('ui-duration-too-long'));
  assert.ok(!rules("animate(el, { x: 100 }, { duration: 0.25 })", 'a.js').includes('ui-duration-too-long'));
  // looping / scroll-scrubbed timelines are exempt
  assert.ok(!rules("gsap.to(el, { rotate: 360, duration: 2, repeat: -1 })", 'a.js').includes('ui-duration-too-long'));
});

test('declarations inside a reduced-motion block are ignored', () => {
  const css = '@media (prefers-reduced-motion: reduce) { .a { transition: all 1s linear; } }';
  assert.deepEqual(rules(css), []);
});

test('project-level reduced motion check', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tm-lint-'));
  writeFileSync(join(dir, 'a.css'), '.a { transition: opacity 200ms ease-out; }');
  let r = lintPaths([dir]);
  assert.ok(r.findings.some((f) => f.rule === 'reduced-motion-required'));
  writeFileSync(join(dir, 'b.css'), '@media (prefers-reduced-motion: reduce) { .a { transition: none; } }');
  r = lintPaths([dir]);
  assert.ok(!r.findings.some((f) => f.rule === 'reduced-motion-required'));
  assert.equal(r.files, 2);
});

test('line numbers point at the declaration', () => {
  const f = lintText('.a {\n  color: red;\n  transition: all 1s;\n}', 'a.css').findings.find((x) => x.rule === 'no-transition-all');
  assert.equal(f.line, 3);
});
