#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { lintPaths, formatFindings } from '../src/lint.js';
import { fromDurationBounce, springToLinear, overshoot, toDurationBounce, dampingRatio } from '../src/spring.js';
import { tokens, toCSS } from '../src/tokens.js';
import { beatFrames, readSeconds } from '../src/video.js';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf8'));

const HELP = `tommy-motion ${pkg.version}

Usage
  tommy-motion lint <file|dir>... [--json] [--max-warnings N]
  tommy-motion spring --stiffness 300 --damping 30 [--mass 1]
  tommy-motion spring --duration 0.4 --bounce 0.2
  tommy-motion spring --preset snappy
  tommy-motion tokens [--format css|json]
  tommy-motion beats --bpm 128 --fps 30 [--count 16] [--every 2] [--offset 0]
  tommy-motion readtime "caption text" [--fps 30] [--last]

lint     find motion anti-patterns (transition: all, layout animation, missing
         reduced-motion, slow UI durations, ease-in entrances, scale(0) ...)
spring   turn a spring into a CSS linear() easing + the duration to pair it with
tokens   print the duration / easing / spring tokens
beats    cut frames on the beat, computed per beat so they never drift
readtime how long a caption or kinetic-type line must stay on screen
`;

const [cmd, ...rest] = process.argv.slice(2);

function lint(args) {
  const { values, positionals } = parseArgs({
    args, allowPositionals: true,
    options: { json: { type: 'boolean' }, 'max-warnings': { type: 'string' } },
  });
  if (!positionals.length) { console.error('lint: give at least one file or directory'); process.exit(2); }
  const { files, findings } = lintPaths(positionals);
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warns = findings.filter((f) => f.severity === 'warn').length;
  if (values.json) console.log(JSON.stringify({ files, errors, warnings: warns, findings }, null, 2));
  else {
    if (findings.length) console.log(formatFindings(findings) + '\n');
    console.log(`${files} file(s), ${errors} error(s), ${warns} warning(s), ${findings.length - errors - warns} note(s)`);
  }
  const max = values['max-warnings'] !== undefined ? Number(values['max-warnings']) : Infinity;
  process.exit(errors > 0 || warns > max ? 1 : 0);
}

function spring(args) {
  const { values } = parseArgs({
    args,
    options: {
      stiffness: { type: 'string' }, damping: { type: 'string' }, mass: { type: 'string' },
      duration: { type: 'string' }, bounce: { type: 'string' }, preset: { type: 'string' },
      json: { type: 'boolean' },
    },
  });
  let s;
  if (values.preset) {
    s = tokens.spring[values.preset];
    if (!s) { console.error(`unknown preset. Try: ${Object.keys(tokens.spring).join(', ')}`); process.exit(2); }
  } else if (values.duration) {
    s = fromDurationBounce({ duration: Number(values.duration), bounce: Number(values.bounce ?? 0) });
  } else if (values.stiffness && values.damping) {
    s = { stiffness: Number(values.stiffness), damping: Number(values.damping), mass: Number(values.mass ?? 1) };
  } else { console.error(HELP); process.exit(2); }
  const lin = springToLinear(s);
  const perceptual = toDurationBounce(s);
  const out = {
    stiffness: +s.stiffness.toFixed(2), damping: +s.damping.toFixed(2), mass: s.mass ?? 1,
    dampingRatio: +dampingRatio(s).toFixed(3),
    perceptualDuration: +perceptual.duration.toFixed(3), bounce: +perceptual.bounce.toFixed(3),
    overshootPct: +(overshoot(s) * 100).toFixed(2),
    settleMs: lin.durationMs, css: `transition: transform ${lin.durationMs}ms ${lin.easing};`,
  };
  if (values.json) console.log(JSON.stringify({ ...out, easing: lin.easing }, null, 2));
  else {
    console.log(`stiffness ${out.stiffness}  damping ${out.damping}  mass ${out.mass}  (ratio ${out.dampingRatio}, bounce ${out.bounce}, overshoot ${out.overshootPct}%)`);
    console.log(`settles in ${out.settleMs} ms\n`);
    console.log(out.css);
  }
}

function printTokens(args) {
  const { values } = parseArgs({ args, options: { format: { type: 'string', default: 'css' } } });
  if (values.format === 'json') console.log(JSON.stringify(tokens, null, 2));
  else console.log(toCSS());
}

function beats(args) {
  const { values } = parseArgs({ args, options: { bpm: { type: 'string' }, fps: { type: 'string', default: '30' }, count: { type: 'string', default: '16' }, every: { type: 'string', default: '1' }, offset: { type: 'string', default: '0' } } });
  if (!values.bpm) { console.error('beats: --bpm is required'); process.exit(2); }
  const frames = beatFrames({ bpm: Number(values.bpm), fps: Number(values.fps), count: Number(values.count), every: Number(values.every), offsetFrames: Number(values.offset) });
  console.log(frames.join(' '));
}

function readtime(args) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: { fps: { type: 'string', default: '30' }, last: { type: 'boolean' } } });
  const s = readSeconds(positionals.join(' '), { last: values.last });
  console.log(`${s.toFixed(2)} s = ${Math.ceil(s * Number(values.fps))} frames @ ${values.fps} fps`);
}

switch (cmd) {
  case 'lint': lint(rest); break;
  case 'spring': spring(rest); break;
  case 'tokens': printTokens(rest); break;
  case 'beats': beats(rest); break;
  case 'readtime': readtime(rest); break;
  case '-v': case '--version': console.log(pkg.version); break;
  default: console.log(HELP); process.exit(cmd ? 2 : 0);
}
