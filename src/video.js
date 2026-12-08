// Small timing helpers for video motion: beat-synced cut frames and caption hold time.

/**
 * Frame numbers of every `every`-th beat. Each frame is computed from the beat
 * index, never by adding a rounded step, so long edits do not drift
 * (accumulating round(fps*60/bpm) at 128 BPM / 30 fps drifts 2 frames by beat 32).
 * @param {{bpm:number, fps:number, count:number, every?:number, offsetFrames?:number}} o
 */
export function beatFrames({ bpm, fps, count, every = 1, offsetFrames = 0 }) {
  if (!(bpm > 0) || !(fps > 0)) throw new RangeError('bpm and fps must be > 0');
  const out = [];
  for (let i = 0; i < count; i++) out.push(offsetFrames + Math.round((i * every * fps * 60) / bpm));
  return out;
}

/** Same computation done the naive way, kept to show the drift it causes. */
export function naiveBeatFrames({ bpm, fps, count }) {
  const step = Math.round((fps * 60) / bpm);
  return Array.from({ length: count }, (_, i) => i * step);
}

const CJK = /[぀-ヿ㐀-䶿一-鿿가-힯]/g;

/**
 * Seconds a caption or kinetic-type line should stay readable:
 * 0.5 s + 0.3 s per word, at least `min` seconds (2 s for the last line).
 * CJK characters count as words at 1.75 characters per word (rule of thumb).
 */
export function readSeconds(text, { last = false, min } = {}) {
  const cjk = (text.match(CJK) || []).length;
  const latinWords = text.replace(CJK, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const words = latinWords + cjk / 1.75;
  const floor = min ?? (last ? 2 : 0);
  return Math.max(floor, 0.5 + 0.3 * words);
}

export const readFrames = (text, fps, opts) => Math.ceil(readSeconds(text, opts) * fps);
