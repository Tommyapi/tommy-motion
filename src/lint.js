// motion-lint: catches the motion mistakes that show up again and again in
// agent-written UI code. Regex based on purpose: fast, no build step, works on
// CSS, SCSS, JS/TS/JSX/TSX, Vue and HTML files alike.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export const EXTENSIONS = new Set([
  '.css', '.scss', '.sass', '.less', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.html',
]);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', 'coverage', '.turbo', 'out']);

const LAYOUT_PROPS = ['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'padding',
  'margin-top', 'margin-left', 'margin-right', 'margin-bottom', 'padding-top', 'padding-left',
  'padding-right', 'padding-bottom', 'max-height', 'max-width', 'min-height', 'min-width'];

export const RULES = {
  'no-transition-all': {
    severity: 'warn',
    why: '`transition: all` animates every property that changes, including layout and color you did not intend, and costs performance. List the properties.',
  },
  'no-layout-animation': {
    severity: 'warn',
    why: 'Animating width/height/top/left/margin/padding triggers layout on every frame. Animate transform and opacity instead (or use FLIP / layout animations).',
  },
  'reduced-motion-required': {
    severity: 'error',
    why: 'The project animates but never checks prefers-reduced-motion. Add a reduced variant: swap movement for an opacity fade, keep the feedback.',
  },
  'ui-duration-too-long': {
    severity: 'warn',
    why: 'UI transitions over 500 ms feel slow. Most interface motion belongs in 150-400 ms; keep long durations for large, rare, choreographed moments.',
  },
  'no-ease-in-entrance': {
    severity: 'warn',
    why: '`ease-in` starts slow, so UI feels laggy right when the user expects a response. Use ease-out for things entering or responding to input.',
  },
  'no-scale-from-zero': {
    severity: 'warn',
    why: 'Nothing in the real world appears from scale(0). Start entrances around scale(0.9-0.97) combined with opacity.',
  },
  'no-will-change-all': {
    severity: 'warn',
    why: '`will-change: all` (or a long list) promotes huge layers and wastes memory. Name only transform/opacity, and only while animating.',
  },
  'expensive-property': {
    severity: 'info',
    why: 'Animating box-shadow or filter: blur() repaints every frame. Fade a pre-rendered shadow layer with opacity, or keep the blur static.',
  },
  'linear-ui-easing': {
    severity: 'info',
    why: '`linear` timing looks mechanical for UI movement. Keep it for spinners, progress, marquees and scroll-linked effects.',
  },
};

const ANIMATION_HINT = /(transition\s*:|transition-property|transition-duration|animation\s*:|animation-name|@keyframes|\.animate\(|gsap\.|anime\(|animate\s*=|<motion\.|motion\(|useSpring|useTransition|AnimatePresence|animation-timeline|view-transition-name)/;
const REDUCED_HINT = /(prefers-reduced-motion|useReducedMotion|reducedMotion|MotionConfig[^>]*reducedMotion|matchMedia\([^)]*reduce)/;

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

function parseDurationsMs(value) {
  const out = [];
  const re = /(-?\d*\.?\d+)\s*(ms|s)\b/g;
  let m;
  while ((m = re.exec(value))) out.push(m[2] === 'ms' ? Number(m[1]) : Number(m[1]) * 1000);
  return out;
}

function splitTopLevel(value) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}

// Ranges of the source that sit inside @media (prefers-reduced-motion: ...) blocks.
function reducedMotionRanges(text) {
  const ranges = [];
  const re = /@media[^{]*prefers-reduced-motion[^{]*\{/g;
  let m;
  while ((m = re.exec(text))) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}') depth--;
    }
    ranges.push([m.index, i]);
  }
  return ranges;
}

const inRanges = (ranges, i) => ranges.some(([a, b]) => i >= a && i < b);

/**
 * Lint one file's contents.
 * @returns {{findings: Array, animates: boolean, handlesReducedMotion: boolean}}
 */
export function lintText(text, file = '<input>') {
  const findings = [];
  const add = (rule, index, detail) => findings.push({
    rule, severity: RULES[rule].severity, file, line: lineOf(text, index), detail, why: RULES[rule].why,
  });
  const skip = reducedMotionRanges(text);

  // CSS-ish declarations: transition / transition-property / transition-duration / transition-timing-function
  const declRe = /(transition(?:-property|-duration|-timing-function)?)\s*:\s*([^;}{]+)/gi;
  let m;
  while ((m = declRe.exec(text))) {
    if (inRanges(skip, m.index)) continue;
    const prop = m[1].toLowerCase();
    const value = m[2].trim();
    const lower = value.toLowerCase();
    if ((prop === 'transition' || prop === 'transition-property') && /(^|[\s,'"`])all\b/.test(lower)) {
      add('no-transition-all', m.index, `${prop}: ${value}`);
    }
    if (prop === 'transition' || prop === 'transition-property') {
      for (const p of LAYOUT_PROPS) {
        if (new RegExp(`(^|[\\s,'"\`])${p}(?=[\\s,'"\`]|$)`).test(lower)) {
          add('no-layout-animation', m.index, `${prop}: ${value}`);
          break;
        }
      }
    }
    if (prop === 'transition' || prop === 'transition-duration') {
      // first time value of each comma item is the duration, the second is the delay
      const ms = splitTopLevel(lower).map((item) => parseDurationsMs(item)[0] ?? 0);
      const longest = Math.max(0, ...ms);
      if (longest > 500) add('ui-duration-too-long', m.index, `${prop}: ${value} (${longest} ms)`);
    }
    // Judge each comma item of a shorthand on its own, so `visibility 0s linear`
    // (a discrete switch) is not read as linear movement.
    const items = prop === 'transition'
      ? splitTopLevel(lower).map((item) => ({
        name: item.trim().split(/\s+/)[0],
        ms: parseDurationsMs(item)[0] ?? 0,
        timing: item,
      }))
      : prop === 'transition-timing-function'
        ? splitTopLevel(lower).map((t) => ({ name: '', ms: 1, timing: t }))
        : [];
    const moving = (n) => n === '' || /^(transform|translate|scale|rotate|opacity|top|left|right|bottom|inset)$/.test(n);
    const real = items.filter((it) => it.ms > 0 && !/^(visibility|display|overlay|content-visibility)$/.test(it.name));
    if (real.some((it) => /\bease-in\b(?!-out)/.test(it.timing))) {
      add('no-ease-in-entrance', m.index, `${prop}: ${value}`);
    }
    if (real.some((it) => moving(it.name) && /\blinear\b(?!\()/.test(it.timing))) {
      add('linear-ui-easing', m.index, `${prop}: ${value}`);
    }
    if (real.some((it) => /^(box-shadow|filter|backdrop-filter)$/.test(it.name))) {
      add('expensive-property', m.index, `${prop}: ${value}`);
    }
  }

  // Layout properties inside @keyframes blocks
  const kfRe = /@keyframes\s+[\w-]+\s*\{/g;
  while ((m = kfRe.exec(text))) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}') depth--;
    }
    const body = text.slice(m.index, i);
    const layout = body.match(/[{;\s](width|height|top|left|right|bottom|margin(?:-\w+)?|padding(?:-\w+)?)\s*:/);
    if (layout) add('no-layout-animation', m.index + layout.index, `@keyframes animates ${layout[1]}`);
  }

  // scale(0) as a starting point
  const scaleRe = /scale\(\s*0(?:\.0+)?\s*\)|scale\s*:\s*0(?:\.0+)?\s*[,}\]]|\bscale\s*:\s*['"]?0['"]?\s*(?:[,}]|$)/gm;
  while ((m = scaleRe.exec(text))) {
    if (inRanges(skip, m.index)) continue;
    add('no-scale-from-zero', m.index, m[0].trim());
  }

  // will-change: all, or many properties
  const wcRe = /will-change\s*:\s*([^;}{]+)/gi;
  while ((m = wcRe.exec(text))) {
    const v = m[1].trim().toLowerCase();
    if (v === 'all' || v.split(',').length > 3) add('no-will-change-all', m.index, `will-change: ${m[1].trim()}`);
  }

  // JS animation configs: duration in seconds (Motion/GSAP) or ms (WAAPI/anime)
  const jsDurRe = /\b(duration|visualDuration)\s*:\s*(\d*\.?\d+)/g;
  while ((m = jsDurRe.exec(text))) {
    if (!/\.(m?[jt]sx?|vue|svelte|astro|html)$/.test(file) && file !== '<input>') continue;
    const n = Number(m[2]);
    const ms = n <= 10 ? n * 1000 : n;
    const context = text.slice(Math.max(0, m.index - 200), m.index);
    const looksLikeMotion = /(transition|animate|gsap|anime|spring|motion|\.to\(|\.from\(|keyframes|tween)/i.test(context);
    const looksLoopy = /(repeat|loop|infinite|yoyo|scrollTrigger|scrub)/i.test(text.slice(Math.max(0, m.index - 200), m.index + 200));
    if (looksLikeMotion && !looksLoopy && ms > 500) add('ui-duration-too-long', m.index, `${m[1]}: ${m[2]} (${ms} ms)`);
  }
  const jsEaseRe = /\bease\s*:\s*['"](ease-?in|easeIn|power\d\.in|in)['"]/g;
  while ((m = jsEaseRe.exec(text))) add('no-ease-in-entrance', m.index, m[0]);

  return {
    findings,
    animates: ANIMATION_HINT.test(text),
    handlesReducedMotion: REDUCED_HINT.test(text),
  };
}

function walk(path, out) {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) {
      if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
      walk(join(path, name), out);
    }
  } else if (EXTENSIONS.has(extname(path).toLowerCase()) && !/\.min\.(js|css)$/.test(path)) {
    out.push(path);
  }
  return out;
}

/**
 * Lint files or directories. Adds a project-level reduced-motion finding.
 * @param {string[]} paths
 */
export function lintPaths(paths) {
  const files = paths.flatMap((p) => walk(p, []));
  const findings = [];
  let animates = false;
  let handles = false;
  let firstAnimated = null;
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const r = lintText(text, file);
    findings.push(...r.findings);
    if (r.animates) { animates = true; firstAnimated ??= file; }
    if (r.handlesReducedMotion) handles = true;
  }
  if (animates && !handles) {
    findings.push({
      rule: 'reduced-motion-required', severity: 'error', file: firstAnimated, line: 1,
      detail: `no prefers-reduced-motion handling found in ${files.length} file(s)`, why: RULES['reduced-motion-required'].why,
    });
  }
  return { files: files.length, findings };
}

export function formatFindings(findings) {
  const icon = { error: 'x', warn: '!', info: 'i' };
  return findings.map((f) => `${icon[f.severity]} ${f.file}:${f.line}  [${f.rule}] ${f.detail}\n    ${f.why}`).join('\n');
}
