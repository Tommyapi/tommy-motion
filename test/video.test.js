import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beatFrames, naiveBeatFrames, readSeconds, readFrames } from '../src/video.js';

test('beat frames at 120 BPM / 30 fps land every 15 frames', () => {
  assert.deepEqual(beatFrames({ bpm: 120, fps: 30, count: 5 }), [0, 15, 30, 45, 60]);
  assert.deepEqual(beatFrames({ bpm: 120, fps: 30, count: 3, every: 4 }), [0, 60, 120]);
  assert.deepEqual(beatFrames({ bpm: 120, fps: 30, count: 2, offsetFrames: 3 }), [3, 18]);
});

test('index-based beats do not drift, naive accumulation does', () => {
  const good = beatFrames({ bpm: 128, fps: 30, count: 33 });
  const naive = naiveBeatFrames({ bpm: 128, fps: 30, count: 33 });
  // exact beat 32 is at 32 * 14.0625 = 450 frames
  assert.equal(good[32], 450);
  assert.equal(naive[32], 448);
  assert.ok(Math.abs(good[32] - naive[32]) >= 2);
});

test('read time: 0.5 s + 0.3 s per word, last line at least 2 s', () => {
  assert.equal(readSeconds('one two three four five'), 0.5 + 1.5);
  assert.equal(readSeconds('Done', { last: true }), 2);
  assert.ok(Math.abs(readSeconds('动效做得好') - (0.5 + 0.3 * (5 / 1.75))) < 1e-9);
  assert.equal(readFrames('one two three four five', 30), 60);
  assert.throws(() => beatFrames({ bpm: 0, fps: 30, count: 1 }), RangeError);
});
