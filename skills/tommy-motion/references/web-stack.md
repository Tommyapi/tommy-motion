# Web motion stack: what to pick and how to write it (checked 2026-12-08)

Verification date: 2026-12-08 (unless a single entry says otherwise). Versions come from the npm registry (`npm view <pkg> version` and `time`). Browser support comes from MDN browser-compat-data 8.1.12 (released 2026-12-03, npm package `@mdn/browser-compat-data`). Anything I could not check is marked "unverified".

---

## 0. Version overview (checked 2026-12-08)

| Library | Latest | Release date | License | Source |
|---|---|---|---|---|
| motion (formerly framer-motion; React/JS) | 15.0.1 | 2026-12-04 (15.0.0 was 2026-11-18) | MIT | npm + [CHANGELOG](https://github.com/motiondivision/motion/blob/main/CHANGELOG.md) |
| motion-v (Vue) | 2.13.0 | 2026-11-18 | MIT | npm |
| gsap | 3.15.1 | 2026-11-04 | GSAP Standard "no charge" License (not OSI open source; free including commercial use; one restriction, see 3.1) | npm + [license](https://gsap.com/standard-license/) |
| @gsap/react (useGSAP) | 2.1.2 | 2025-01-15 | Same GSAP Standard License | npm |
| animejs | 5.0.0 | 2026-12-01 (4.5.0 was 2026-06-22) | MIT | npm + GitHub release |
| @react-spring/web | 10.1.2 (11.0.0-beta.3 on the next channel) | 2026-06-24 | MIT | npm |
| @formkit/auto-animate | 0.11.0 | 2026-11-23 | MIT | npm |
| lenis | 1.3.30 | 2026-12-01 | MIT | npm + GitHub release |
| three | 0.187.0 (r187) | 2026-10-30 | MIT | npm + GitHub release |
| @react-three/fiber | 9.8.2 | 2026-10-14 | MIT | npm |
| @react-three/drei | 10.7.9 | 2026-09-25 | MIT | npm |
| @theatre/core | 0.7.2 | 2024-05-19 (last repo push 2024-08-14) | Apache-2.0 | npm + GitHub |
| @splinetool/runtime | 2.0.230 | 2026-12-07 | npm metadata has no license; unverified | npm |
| @splinetool/react-spline | 4.2.0 | 2026-11-05 | npm metadata empty; unverified | npm |
| react / react-dom | 19.3.1 | 2026-10-14 (19.3.0 was 2026-09-09) | MIT | npm |

Note: these version numbers are much newer than common training knowledge (Motion 15, anime.js 5, GSAP 3.15). Before writing code, still run `npm view` against the version in the target project's lockfile.

---

## 1. Decision tree

Priority rule: **native CSS first, then Motion (component state/layout), then GSAP (timelines, scroll choreography, SVG, text), then 3D**.

```
Need
├─ Hover/focus/press changes to color, shadow, opacity
│    └─ CSS transition (transition-behavior: allow-discrete handles display)
├─ Fade/slide in when an element mounts (no interruption needed)
│    └─ CSS @starting-style (Chrome 117 / Safari 17.5 / Firefox 129)
├─ Simple loading / shimmer / infinite loop
│    └─ CSS @keyframes
├─ "Spring feel" without mid-flight interruption
│    └─ CSS linear() sampling (Chrome 113 / Firefox 112 / Safari 17.2); generate the curve with Motion's CSS-spring tool or anime.js spring
├─ Scroll-progress driven (progress bar, parallax, entry progress, simple sticky narrative)
│    └─ CSS scroll-driven: animation-timeline: scroll()/view()
│       (Chrome 115 / Safari 26 / Firefox 159 [BCD values; whether released as stable is unverified])
│       Unsupported browsers -> @supports fallback to the static end state, or a JS fallback with Motion scroll() / GSAP ScrollTrigger
├─ Shared-element transition between pages/states
│    ├─ Same document (SPA): View Transitions API; in React use <ViewTransition> (see section 6)
│    ├─ Cross document (MPA): @view-transition { navigation: auto } (Chrome 126 / Safari 18.2 / Firefox 162 [BCD values; release status unverified])
│    └─ Needs continuous interruption or gesture reversal -> do not use View Transitions; use Motion layout / layoutId
├─ React/Vue component-state driven
│    ├─ Animate before leaving the DOM (exit) -> Motion AnimatePresence
│    ├─ Layout changes (list reorder, card expand, tab underline slide) -> Motion layout / layoutId
│    ├─ Gestures: drag / hover / tap / spring velocity inheritance -> Motion
│    ├─ Height 0 <-> auto -> Motion animate height:"auto"; interpolate-size works in Chromium only (Firefox/Safari not supported)
│    └─ Zero-config list add/remove tweening -> AutoAnimate (one line)
├─ Multi-step timelines / scroll scrub + pin / SVG stroke and morph / per-character or per-line text splitting / Flip layout switches
│    └─ GSAP (ScrollTrigger, SplitText, Flip, DrawSVG, MorphSVG, all free)
├─ Smooth scrolling feel (inertia)
│    └─ Lenis (sync with GSAP ScrollTrigger, see 3.4); skip it if not needed, native scroll is steadier
├─ Scroll-driven video (cinematic narrative site)
│    └─ Section 6.3: short-GOP video + currentTime, or canvas frame sequence
└─ Real 3D
     ├─ One rotatable product / AR -> <model-viewer>
     ├─ Custom hero / particles / shaders -> three.js
     ├─ React site -> R3F + drei
     ├─ Visual keyframe editing of a 3D timeline -> Theatre.js (note: maintenance has stalled)
     └─ Designer-led, little code -> Spline (closed-source runtime; watch license and bundle size)
```

Two additions:
1. Do not let two engines write the same property on the same element (for example Motion drives `transform` and GSAP also drives `transform`). They overwrite each other. Split the work: Motion handles component enter/exit, layout and gestures. GSAP handles page-level scroll narrative, SVG and text.
2. Load only the engine you need (Motion 15 loads `layout`/`drag` asynchronously on demand, about 30% smaller; GSAP plugins are imported on demand).

---

## 2. Motion (motion.dev, formerly framer-motion)

- Version: 15.0.1 (2026-12-04). License MIT. Vue version `motion-v` 2.13.0, MIT. Sources: npm, [CHANGELOG](https://github.com/motiondivision/motion/blob/main/CHANGELOG.md) (MIT repo).
- 15.0.0 (2026-11-18) highlights: SVG attributes (cx/r/strokeWidth) are written as style where possible, up to 20% faster; `AnimatePresence` automatically adds `inert` to exiting elements; `layout`/`drag` load asynchronously on demand; components re-rendered with unchanged props are 90% faster; `opacity: 0` is rendered as `0.001` on mount (helps LCP detection).
- Recent 14.x additions: `spring` `visualDuration`/`bounce` now respect `velocity` (14.12); layout animations keep spring velocity, `mass: "auto"` (14.13); `transition.out` (14.7); `press` supports `count/hold/repeat` (14.10); `pinch` multi-touch (14.11).
- Official AI/agent support (verified): **yes**. `motiondivision/ai-kit` (v8.0.0 on 2026-11-28; repo verified to exist; **the repo has no LICENSE file, so treat it as paraphrase-only**) provides: `npx motion-ai` installs a `/motion` skill and configures a free hosted MCP (`https://mcp.motion.dev`, no API key). The skills are served by the MCP server (animate, modal, performance-audit, add-component, docs, css-spring, transition-preview, upgrade). Motion+ members get a paid MCP (MotionScore performance audit, 450+ example sources). MotionScore and the example sources are paid features.

### 2.1 Import rules (stressed by the official agent skill; paraphrased from ai-kit `skills/animate/react.md`)
- Do not import from `framer-motion` any more. React client components use `motion/react`. Server components use `import * as motion from "motion/react-client"` (motion elements only; hooks, AnimatePresence and MotionConfig still need `"use client"`).
- `animate()`: import from `motion/react` in React files, from `motion` elsewhere.
- Never call `.get()` on a MotionValue during render. Use `useTransform(() => ...)` or read it in an effect or callback.
- The form `useTransform(value, (v)=>...)` is deprecated. Use `useTransform(value, inputRange, outputRange)` or the function form `useTransform(() => a.get()*2)`.
- Listen to a MotionValue with `.on("change", fn)`, not `.onChange`.

### 2.2 Minimal snippets (React)

```jsx
// 1) Layout animation + shared element (tab underline)
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useId } from "motion/react";

function Tabs({ tabs, active, setActive }) {
  const id = useId(); // layoutId must be unique when the component has several instances
  return tabs.map(t => (
    <button key={t} onClick={() => setActive(t)} style={{ position: "relative" }}>
      {t}
      {active === t && (
        <motion.span layoutId={`underline-${id}`} className="underline"
          transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }} />
      )}
    </button>
  ));
}
```

```jsx
// 2) AnimatePresence: keep the conditional inside it, and give children a stable key
<AnimatePresence mode="wait" initial={false}>
  {open && (
    <motion.div key="panel"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }} />
  )}
</AnimatePresence>
// mode: "sync" (default) | "wait" (one child at a time) | "popLayout" (exiting element leaves the flow, sibling layout fills in at once; parent position must not be static)
```

```jsx
// 3) useScroll: scroll-progress driven (uses the hardware-accelerated path by default)
function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  return <section ref={ref}><motion.img style={{ y }} src="..." alt="" /></section>;
}
```

```jsx
// 4) Spring syntax: visualDuration + bounce (easier to tune than stiffness/damping, and lines up with other timed animations)
<motion.div whileHover={{ scale: 1.04 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.2 }} />
// Non-numeric values (colors etc.) do not use spring physics; use a fixed duration/ease
```

```jsx
// 5) Reduced motion: put one MotionConfig at the root
<MotionConfig reducedMotion="user"><App /></MotionConfig>
// "user" = when the user enables reduced motion, transform and layout animations are turned off; opacity/color animations stay
```

```js
// 6) Plain JS (motion package)
import { animate, stagger, scroll, inView } from "motion";
animate(".card", { opacity: [0, 1], y: [20, 0] }, { delay: stagger(0.06), type: "spring", visualDuration: 0.5, bounce: 0.2 });
scroll(animate(".bar", { scaleX: [0, 1] }));              // bind to page scroll progress
inView(".reveal", (el) => { animate(el, { opacity: 1 }); }); // on entering the viewport
```

```vue
<!-- Vue: motion-v -->
<script setup>import { motion } from "motion-v";</script>
<template><motion.div :initial="{ opacity: 0 }" :animate="{ opacity: 1 }" /></template>
```

### 2.3 Pitfalls (Motion)
- Height 0 <-> auto triggers layout every frame. Use it for small content only. For large content use `layout` or transform.
- `layoutId` must be unique across instances (`useId`). Otherwise all instances share one indicator.
- A child used as a direct child of `popLayout` must forward its `ref` to a DOM node.
- Keep `AnimatePresence` mounted all the time and put the condition inside it. Without a stable key on the child, exit does not fire.
- With Radix: use `asChild` + `motion.*`. For exit animations, lift `open` into `useState`, and put `forceMount` on the Radix component only, not on a DOM element.
- Cases where an accelerated animation falls back to the main thread: `onUpdate`, `transformTemplate`, `type:"inertia"`, layout animations, SVG elements. These are still fast enough. Do not break code to avoid them.
- Server rendering: hooks only work in client components. The SSR first frame writes `initial` into the HTML. To avoid a flash, use `initial={false}` or make `initial` match `animate`.
- Do not use spring overshoot in serious financial UI. Official guidance: 150-300ms for small elements, <=500ms for large panels.

---

## 3. GSAP

### 3.1 License and version (verified)
- 3.15.1 (npm, 2026-11-04). After the Webflow acquisition **all plugins are free**, including the former Club plugins SplitText, MorphSVG, DrawSVG, ScrollSmoother, Inertia and others. Everything is imported from the public `gsap` package (`gsap/SplitText`, `gsap/MorphSVGPlugin`, etc.). **No** `.npmrc` token or private registry is needed (the official skills say outright that the old instructions are outdated).
- License: [GSAP Standard "no charge" License](https://gsap.com/standard-license/) (original text read 2026-12-08). Free for commercial use. **The only restriction**: you may not use GSAP in a tool that lets users build visual animations without code and that competes with Webflow's visual animation builder. The official FAQ states clearly that having an AI tool generate GSAP code is not a prohibited use. GSAP is not OSI open source. Depending on it from an open-source repo is fine, but do not copy its source into an MIT repo.
- Official AI skills (verified to exist): **`github.com/greensock/gsap-skills`**, MIT, still updated on 2026-12-08 (push 2026-12-08; latest commit 2026-04-21), 8 skills: gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-react, gsap-frameworks, gsap-utils, gsap-performance. Indexed in Context7 (`/greensock/gsap-skills`, `/websites/gsap`). Short quotes with attribution are allowed.

### 3.2 Minimal snippets

```js
// Register (once only; every plugin must be registered)
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
gsap.registerPlugin(ScrollTrigger, SplitText, Flip, DrawSVGPlugin, MorphSVGPlugin);
```

```js
// A) ScrollTrigger: pin + scrub timeline (animate the children, not the pinned element itself)
const tl = gsap.timeline({
  scrollTrigger: { trigger: ".stage", start: "top top", end: "+=200%", scrub: 1, pin: true }
});
tl.from(".title", { yPercent: 30, autoAlpha: 0 })
  .to(".bg", { scale: 1.15 }, "<")
  .from(".copy", { autoAlpha: 0, y: 40 });

// Batch entrances (cheaper than one trigger per element)
ScrollTrigger.batch(".card", {
  start: "top 85%", once: true,
  onEnter: (els) => gsap.from(els, { autoAlpha: 0, y: 40, stagger: 0.1, overwrite: true })
});
```

```js
// B) SplitText (create / mask / autoSplit / onSplit, 3.13+)
SplitText.create(".headline", {
  type: "lines, words", mask: "lines", autoSplit: true,
  onSplit(self) {                       // re-splits when fonts load or width changes; return the animation so it stays in sync
    return gsap.from(self.words, { yPercent: 110, duration: 0.8, ease: "power4.out", stagger: 0.05 });
  }
});
```

```js
// C) Flip: record state -> change the DOM -> Flip.from
const state = Flip.getState(".card, .card-image");
panel.classList.toggle("expanded");
Flip.from(state, { duration: 0.7, ease: "power2.inOut", absolute: true });

// D) DrawSVG / MorphSVG (stroke draw / morph)
gsap.from("#path", { drawSVG: 0, duration: 1 });                     // the element needs a visible stroke
gsap.to("#diamond", { morphSVG: "#bolt", duration: 1, ease: "power2.inOut" });
// If the shape twists or flips: morphSVG: { shape: "#bolt", type: "rotational", shapeIndex: 2 }
// 3.14+ adds smooth / curveMode options to remove kinks mid-morph
```

```jsx
// E) React: useGSAP (auto cleanup + scope + contextSafe)
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP, ScrollTrigger);

function Section() {
  const root = useRef(null);
  useGSAP((ctx, contextSafe) => {
    gsap.from(".item", { autoAlpha: 0, y: 30, stagger: 0.08 });
    const onClick = contextSafe(() => gsap.to(".item", { rotate: 180 })); // animations created in event callbacks must be wrapped in contextSafe
    root.current.addEventListener("click", onClick);
    return () => root.current.removeEventListener("click", onClick);
  }, { scope: root, dependencies: [], revertOnUpdate: false });
  return <section ref={root}>...</section>;
}
```

```js
// F) matchMedia: breakpoints + reduced-motion fallback (animations and ScrollTriggers revert automatically when the condition ends)
const mm = gsap.matchMedia();
mm.add({ desktop: "(min-width: 800px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
  const { desktop, reduce } = ctx.conditions;
  if (reduce) { gsap.set(".reveal", { autoAlpha: 1 }); return; }   // jump straight to the end state
  gsap.from(".reveal", { y: desktop ? 60 : 30, autoAlpha: 0, scrollTrigger: ".reveal" });
});
// On component unmount: mm.revert(). Do not nest gsap.context() inside matchMedia
```

### 3.3 Pitfalls (GSAP)
- Next.js/SSR: put all gsap/ScrollTrigger calls inside `useGSAP`/`useEffect`. Do not run them during server rendering.
- Selectors must have a `scope`. Otherwise they match elements outside the component.
- If creation order is not top to bottom, set `refreshPriority`. After layout changes call `ScrollTrigger.refresh()` (debounced).
- Late-loading images or fonts shift pin positions. Call `ScrollTrigger.refresh()` first, or give the container a fixed height / aspect-ratio.
- Remove `markers: true` before shipping.
- Mixing with `position: sticky` conflicts easily. Pick one narrative mechanism.
- Use `autoAlpha` instead of `opacity` for fades (at 0 it also sets `visibility:hidden`, so the element is not interactive).
- Use `gsap.quickTo()` for high-frequency updates such as mouse follow. Do not call `gsap.to` every time.
- SplitText is now part of GSAP and free, so the third-party SplitType library is no longer needed. Current GSAP is 3.15.1.
- Advice from the official skills (MIT, may be quoted): Do NOT "Set will-change or force3D on every element just in case".

### 3.4 Lenis + ScrollTrigger sync (the official way from the Lenis README)

```js
import Lenis from "lenis";
import "lenis/dist/lenis.css";
const lenis = new Lenis();                       // 1.3.30
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000)); // GSAP ticker is in seconds, Lenis wants milliseconds
gsap.ticker.lagSmoothing(0);
```
Without GSAP: `new Lenis({ autoRaf: true })`.

---

## 4. Other libraries

### 4.1 anime.js v5 (5.0.0, 2026-12-01, MIT)
- Current API (modular since v4, v5 keeps it): `import { animate, createTimeline, stagger, spring, onScroll, createDraggable, createScope, splitText, utils } from "animejs"`. New in v5: an in-browser visual editor at `animejs.com/editor`, a `muted` parameter, `spring().stretch(ms)`, `utils.parseColor()`. `duration`/`settlingDuration` became read-only.
- Breaking changes (v4 -> v5, per the release notes): a new animation cancels older animations on the same property that are scheduled to start after it; `engine.pause()` now also pauses draggables and scroll-synced animations; `utils.get()` returns the `rgba()` form; `currentTime` is read-only whole milliseconds; the target property name `muted` can no longer be animated. For v3 migration see the official migration guide.

```js
import { animate, stagger, createTimeline, spring } from "animejs";
animate(".square", { x: 320, rotate: { from: -180 }, duration: 1250,
  delay: stagger(65, { from: "center" }), ease: "inOutQuint", loop: true, alternate: true });
animate(".ball", { y: 200, ease: spring({ bounce: 0.5 }) });     // physical spring easing
```
- Positioning: small size, simple API, works on DOM/SVG/Canvas/WebGL objects. Scroll and timeline features are weaker than GSAP, layout animation is weaker than Motion. Use it for small sites or when you do not want the GSAP license.
- Pitfalls: the v4 -> v5 replacement semantics above. Reduced motion needs your own `matchMedia` check, the library does not handle it (no official automatic switch seen; unverified).

### 4.2 React Spring (@react-spring/web 10.1.2, 2026-06-24, MIT; v11 beta on the next channel)
```jsx
import { useSpring, animated, useTransition } from "@react-spring/web";
const styles = useSpring({ from: { opacity: 0, y: 20 }, to: { opacity: 1, y: 0 }, config: { tension: 170, friction: 20 } });
return <animated.div style={styles} />;
```
- Positioning: physical springs, cross-platform (web/native/three). For web-only component-state animation, Motion's layout/AnimatePresence/gestures are more complete. For spring animation inside R3F, React Spring fits well (same pmndrs family).
- Pitfalls: you must use `animated.*` elements. `useTransition` for enter/exit is wordier than AnimatePresence. For reduced motion you must read `useReducedMotion` yourself (whether the library ships its own hook is unverified).

### 4.3 AutoAnimate (@formkit/auto-animate 0.11.0, 2026-11-23, MIT)
```js
import autoAnimate from "@formkit/auto-animate";
autoAnimate(document.querySelector(".list"));       // children added/removed/reordered inside the parent are tweened automatically
// React: import { useAutoAnimate } from "@formkit/auto-animate/react"; const [parent] = useAutoAnimate();
```
- Positioning: zero-config list add/remove/move. No gestures, no custom curve choreography.
- Pitfalls: it only affects direct children. Switch to Motion when you need fine exit control. Reduced-motion behavior: I recall the library respects `prefers-reduced-motion` by default (there is a `disrespectUserMotionPreference` option), but I could not confirm this from the README. Unverified.

### 4.4 Lenis (1.3.30, 2026-12-01, MIT)
- Built on native scroll (`position: sticky`, anchors and accessibility keep working). `respectReducedMotion` defaults to `true` (confirmed in the README settings table): with reduced motion on, smoothing is off and programmatic scrolling is instant.
- Pitfalls: nested scroll containers need `data-lenis-prevent` or `allowNestedScroll`. Call `lenis.stop()` while a modal/drawer is open. After a route change call `lenis.scrollTo(0,{immediate:true})`. Touch devices are not smoothed by default (native inertia is better). Do not run two raf loops (use either `autoRaf` or a manual `gsap.ticker.add`, not both).

---

## 5. Native CSS (browser support from MDN browser-compat-data 8.1.12, 2026-12-03; table queried 2026-12-08)

Numbers such as "Firefox 159/162" come from BCD. **I did not verify whether those versions have shipped as stable releases.** Before shipping, check the target browser versions on caniuse/MDN.

| Feature | Chrome/Edge | Firefox | Safari | iOS Safari | Notes |
|---|---|---|---|---|---|
| `animation-timeline` `scroll()`/`view()`, `animation-range`, `view-timeline`, `timeline-scope` | 115 (timeline-scope 116) | 159 | 26 | 26 | Progressive enhancement; `@supports (animation-timeline: scroll())` |
| `view-transition-name` / `document.startViewTransition` (same document) | 111 | 144 | 18 | 18 | |
| `view-transition-class` | 125 | 144 | 18.2 | 18.2 | |
| `@view-transition` (cross document, MPA) | 126 | 162 | 18.2 | 18.2 | `pagereveal`/`pageswap` events same; Chrome 123 |
| View Transition types (`:active-view-transition-type`) | 125 | 147 | 18.2 | 18.2 | |
| `document.activeViewTransition` | 142 | 147 | 26.2 | 26.2 | |
| Nested `view-transition-group` | 140 | no | no | no | |
| `@starting-style` | 117 | 129 | 17.5 | 17.5 | |
| `transition-behavior: allow-discrete` | 117 | 129 (BCD marks partial) | 17.4 | 17.4 | |
| `linear()` easing | 113 | 112 | 17.2 | 17.2 | Used to express springs/bounces |
| `interpolate-size` / `calc-size()` | 129 | no | `interpolate-size` preview only; `calc-size` no | no | Chromium only; elsewhere use Motion or the grid-rows trick |
| `@property` | 85 | 128 | 16.4 | 16.4 | Animate gradient angles, number counters |
| `animation-trigger` / `trigger-scope` (scroll-triggered playback) | 146 | no | no | no | Too new, do not depend on it |
| `sibling-index()` | 138 | 154 | 26.2 | 26.2 | For CSS stagger |
| JS `ScrollTimeline` | 115 | 159 | 26 | 26 | |
| `prefers-reduced-motion` | 74 | 63 | 10.1 | 10.3 | |

### 5.1 Minimal snippets

```css
/* A) Scroll-driven: progress bar + element entrance (with fallback) */
@keyframes grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }
.progress { transform-origin: 0 50%; animation: grow linear both; animation-timeline: scroll(root block); }

@keyframes reveal { from { opacity: 0; transform: translateY(40px) } to { opacity: 1; transform: none } }
@supports (animation-timeline: view()) {
  .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
}
@media (prefers-reduced-motion: reduce) { .reveal, .progress { animation: none; } }
```

```css
/* B) Entrance without JS + display takes part in the exit transition */
.dialog { opacity: 1; transition: opacity .25s, display .25s allow-discrete, overlay .25s allow-discrete; }
@starting-style { .dialog { opacity: 0; } }
.dialog:not([open]) { opacity: 0; display: none; }
/* The shorthand transition-behavior: allow-discrete is equivalent to adding allow-discrete inside transition */
```

```css
/* C) linear() spring (curve points are generated by a tool; this is only an illustration of the shape, not an exact spring) */
.card { transition: transform .6s linear(0, .28 12%, .78 28%, 1.04 44%, .99 62%, 1 100%); }
/* Exact values: use the Motion AI Kit css-spring tool or an anime.js spring export.
   Note: the returned duration is longer than the perceived duration you asked for (it includes settling); align other parallel animations to the perceived duration. */
```

```css
/* D) Cross-document View Transitions (MPA, two additions are enough) */
@view-transition { navigation: auto; }
.product-img { view-transition-name: hero; view-transition-class: card; }
::view-transition-group(.card) { animation-duration: .35s; }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; } }
```

```js
// E) Same-document View Transition (with feature detection + fallback)
function go(update) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  document.startViewTransition(update);
}
```

```css
/* F) interpolate-size: height 0 <-> auto (Chromium only; other browsers just jump, nothing breaks) */
:root { interpolate-size: allow-keywords; }
.panel { height: 0; overflow: clip; transition: height .3s; }
.panel.open { height: auto; }

/* G) @property: make a gradient angle animatable */
@property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.glow { background: conic-gradient(from var(--angle), #f0f, #0ff, #f0f); animation: spin 4s linear infinite; }
@keyframes spin { to { --angle: 360deg; } }
```

### 5.2 Pitfalls (CSS)
- Scroll-driven animations run on the compositor thread. **Do not animate properties that trigger layout inside them.** `animation-timeline` must come after the `animation` shorthand, otherwise the shorthand resets it.
- The default `animation-range` of `view()` is too wide. Always write `entry`/`cover`/`exit` explicitly, or the animation feels like it finishes early.
- View Transitions: `view-transition-name` must be unique at any one moment (a duplicate makes the whole transition fail). Naming every item in a long list is slow. Use `view-transition-class` plus a few names.
- `@starting-style` only applies on first render or when display changes from none. Elements that already exist do not trigger it.
- `interpolate-size` is not supported in Firefox/Safari. Design it so that "no motion" still works.
- `prefers-reduced-motion`: this does not mean turning off every change. Remove movement, scaling, parallax and flicker. Keep fades or switch instantly.

---

## 6. React `<ViewTransition>`, 3D and scroll narrative

### 6.1 React `<ViewTransition>` (finding: now exported in the stable React 19.3.x)
- How I checked: I downloaded the production bundle of `react@19.3.1` (`latest` tag, 2026-10-14). `exports.ViewTransition`, `exports.addTransitionType` and `exports.Activity` all exist. react.dev has an official API reference page, `react.dev/reference/react/ViewTransition` (read 2026-12-08, no Canary/Experimental label on the page). I did not find an official release note that says from which version it is stable. So I only claim that "19.3.1 latest exports it and the docs are in the regular Reference", and I do not claim the first stable version number.
- Trigger rule: only updates wrapped in `startTransition` / `<Suspense>` / `useDeferredValue` trigger it. A plain `setState` does not. Four triggers: enter, exit, update, share (same name pairs a shared element).
- `<ViewTransition>` must sit **before** any DOM node (if a `<div>` wraps it, enter/exit do not fire).
- Style with "View Transition Class". Do not hand-write `::view-transition-*(name)`:

```jsx
import { ViewTransition, startTransition, addTransitionType } from "react";

<ViewTransition enter="slide-in" exit="slide-out" default="none">
  <Panel />
</ViewTransition>

// CSS
// ::view-transition-old(.slide-out) { animation: ... }
// ::view-transition-new(.slide-in)  { animation: ... }

startTransition(() => { addTransitionType("nav-forward"); setPage(next); });

// Shared element: same name, and only one in the whole app at any one moment
<ViewTransition name={`product-${id}`}><Img /></ViewTransition>

// JS driven (Web Animations API); must return a cleanup function
<ViewTransition onEnter={(inst) => { const a = inst.new.animate([{opacity:0},{opacity:1}], {duration:300}); return () => a.cancel(); }} />
```
- Pitfalls (official): React calls `startViewTransition` itself, so **do not** call it by hand on the same page. A transition inside popstate (the back button) must finish synchronously, so the back animation is skipped unless the router uses the Navigation API. React does not handle reduced motion automatically, so write the media query yourself. Duplicate names throw an error. It works as a screenshot move plus cross-fade, not a per-element layout animation, so continuity is lower than Motion `layout`. Add more `<ViewTransition>` boundaries if needed. It supports DOM only for now.
- Trade-off against Motion: page-level / route-level shared elements and Suspense reveals -> `<ViewTransition>`. Gestures that can be interrupted mid-flight, or springs that inherit velocity -> Motion.

### 6.2 3D positioning (versions in section 0)
| Tool | Positioning | When to use | Notes |
|---|---|---|---|
| `<model-viewer>` (Google) | One model, rotate/zoom/AR | Product showcase, mobile AR | No JS code needed; version not verified in this section |
| three.js r187 | General WebGL/WebGPU | Custom hero, particles, shaders, scroll linkage | `WebGPURenderer` needs `await renderer.init()` and does not fall back to WebGL2 automatically; in production WebGLRenderer is the safest |
| React Three Fiber 9.8.2 + drei 10.7.9 | Declarative three for React | React/Next sites that need to link with React state | `<Canvas>` must be a client component; do not call setState inside `useFrame` |
| Theatre.js 0.7.2 | Visual keyframe editing for 3D/DOM | When you need a designer-style timeline | **Maintenance has stalled**: last npm release 2024-05, last repo push 2024-08; risky as a core dependency |
| Spline | Designer-led 3D scenes embedded in a page | Little code, fast results | Runtime package is closed source and npm declares no license (unverified); size and performance are hard to control; mobile needs a fallback image |

General budget: one model <=2-3 MB (Draco + WebP textures), triangles <=150k on desktop and <=80k on mobile; `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`; always provide a poster; mount lazily with IntersectionObserver and stop the render loop when out of the viewport. 3D is the most expensive option. If video or Lottie will do, skip 3D.

### 6.3 Scroll-driven video: two correct approaches
Selection rule: **a cinematic page with 2-4 sections, each <=8 seconds -> video + `currentTime`. If you need Apple-level smoothness, exact reverse playback, or it still stutters on iOS in testing -> frame sequence + canvas.** Do not mix the two.

**Video + currentTime**
- Core problem: `video.currentTime = x` can only land on the "nearest seekable frame". Normal encodes have a keyframe every 2-10 seconds, so scrolling jumps once a second. The fix is not throttling. **Encode with a short GOP / all keyframes.**
- Encoding (desktop): `ffmpeg -i in.mp4 -an -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart desk.mp4`. For mobile scale down to 720 wide and use `-g 4`. For the smoothest result use `-g 1` (large files; scale down to the render size). Put WebM first and MP4 as the Safari fallback.
- Runtime: fetch the whole clip into a Blob (`URL.createObjectURL`) and assign it to the video, so it does not depend on HTTP Range. Use `muted playsinline`. **Do not queue a new seek while a seek is in progress (`video.seeking`).** Use rAF for inertia interpolation (`cur += (target-cur)*0.18`) so it eases to a stop and rewinds smoothly. On iOS, warm up with `play().then(pause)` on the first touch, otherwise a seek-only video stays black. The poster must be the same source and same frame as the first video frame. Hide the poster after the video's `seeked`.
- Host on the same origin. Preload only the current section +/-1.6 screens. Under `prefers-reduced-motion`, do not load the video; use the poster with a fade.
- Skeleton (GSAP ScrollTrigger only produces the progress; the seek happens in rAF):

```js
ScrollTrigger.create({ trigger: "#film", start: "top top", end: "bottom bottom", onUpdate: s => target = s.progress });
(function tick(){
  if (ready && !v.seeking) {
    cur += (target - cur) * 0.18;
    const t = Math.min(cur, 0.999) * v.duration;
    if (Math.abs(v.currentTime - t) > 0.008) v.currentTime = t;
  }
  requestAnimationFrame(tick);
})();
```

**Canvas frame sequence**
- Export: `ffmpeg -i in.mp4 -vf "fps=24,scale=1600:-2" -c:v libwebp -quality 80 seq/%04d.webp` (mobile tier `fps=12,scale=960:-2`). Budget: 100-150 frames on desktop, 60-80 on mobile. Decoded memory is about width x height x 4 x frame count, so 150 frames at 1080p is about 1 GB, which crashes iOS tabs.
- Runtime: load frames nearest to the current scroll position first, cap canvas DPR at 2, **call `drawImage` only when the frame index changes**, and do not put hundreds of `<img>` elements in the DOM.

**Public starting points (use for reference, do not copy wholesale)**: [oso95/scroll-world](https://github.com/oso95/scroll-world) (MIT, 11,679 stars, last push 2026-07-29), a zero-dependency scrub engine; its weak point is no `destroy()`, so repeated SPA mounts leak listeners. [nateherkai/scroll-craft](https://github.com/nateherkai/scroll-craft) (MIT, 5,805 stars, last push 2026-09-30), driven by `data-sc-*` attributes, includes a headless acceptance script. Star counts were measured with `gh api` on 2026-12-08.

---

## 7. Fallbacks and accessibility: `prefers-reduced-motion` per library

Principle: reduced motion does not mean no motion. Remove movement, scaling, parallax, rotation and flicker. Keep opacity fades or jump to the end state. Also keep keyboard access and visible focus, and make sure content does not need animation to be readable.

| Approach | How |
|---|---|
| CSS | `@media (prefers-reduced-motion: reduce) { *, ::before, ::after { animation: none !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }` (blunt catch-all; the careful way is to turn off only movement-type effects) |
| Scroll-driven CSS | Wrap in `@media (prefers-reduced-motion: no-preference) { ... animation-timeline ... }` so the default is static |
| View Transitions | `@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; } }`; in JS, detect before calling |
| React `<ViewTransition>` | React does not handle it. Use the same media query to turn off the matching classes |
| Motion | `<MotionConfig reducedMotion="user">` at the root (turns off transform/layout, keeps opacity/color); or branch yourself with `useReducedMotion()` |
| GSAP | `gsap.matchMedia()` with a `(prefers-reduced-motion: reduce)` condition; inside it use `gsap.set` to the end state; it reverts when the condition ends. For a manual refresh use `gsap.matchMediaRefresh()` |
| anime.js | Check `matchMedia` yourself; when reduced, use `duration: 0` or skip creating the animation (no automatic switch seen in the library; unverified) |
| Lenis | `respectReducedMotion` defaults to true (smoothing off, programmatic scroll instant); `lenis.prefersReducedMotion` is readable |
| three/R3F | Turn off auto-rotation and entrance animation, render on demand (`frameloop="demand"`); do not load video/frame sequences, use the poster |
| Scroll-driven video | Keep the poster only when reduced; do not load the video |

Also: pointer interactions such as Motion `Reorder` and drag need a keyboard equivalent (the official skills suggest arrow keys). Do not convey state through animation alone. Keep flashing to <=3 times per second.

---

## 8. Performance

- **Compositor-friendly properties**: animate only `transform` (including the individual transform properties `translate/scale/rotate`), `opacity`, `filter` and `clip-path`. Do not animate `width/height/top/left/margin/padding`. When size or position changes because of layout, use Motion `layout` or GSAP Flip (they tween with transform). Do not tween layout properties.
- **will-change**: give it only to elements that are about to move and would otherwise fall back to the main thread. Remove it when the animation ends. Pure CSS animations and Motion's hardware-accelerated animations promote layers by themselves, so it is not needed. Both the Motion and GSAP official skills explicitly advise against adding it to everything.
- **Zero allocation per frame**: in rAF / `useTransform` callbacks / pointermove / `onUpdate`, avoid creating objects, `Object.entries`, `forEach/map` (use a for loop). (Paraphrased from Motion ai-kit.)
- **Pause with IntersectionObserver**: pause animations, video, canvas and three render loops that are out of the viewport (`inView()`, ScrollTrigger `onToggle`, `IntersectionObserver` + cancel rAF). On unmount call `ctx.revert()` / `mm.revert()` / `lenis.destroy()` / `URL.revokeObjectURL`.
- **Scroll**: a small `scrub` value such as `scrub: 1` reduces work. Pin only what is necessary. Keep one scroll mechanism per page (Lenis + ScrollTrigger share one ticker).
- **Mobile**: on `(hover:none) and (pointer:coarse)` switch to lower-tier assets (video 720p / `-g 4`, frame sequence 60-80 frames). For three, cap DPR, use few lights, turn off post-processing, and fall back to a poster if it still cannot run. Ignore height-only resizes caused by the URL bar collapsing, so scroll position does not jump. Test on mid-to-low-end Android and iOS Safari first.
- **Number of simultaneous animations**: hundreds of running tweens/ScrollTriggers need testing on low-end devices. For lists use stagger instead of one tween per item, and animate only visible items in long lists.
- **Audit tools**: Motion+ MotionScore (paid, S-F rating, upgrade suggestions by property tier; use as a reference only). In general use the Chrome DevTools Performance panel and Lighthouse (CLS/INP).
- **CLS/LCP**: entrance animations must not delay the main hero image. Motion 15 renders `opacity:0` as `0.001` on mount for exactly this reason, so the LCP candidate is not judged invisible.

---

## 9. Existing agent-skill repos: what was taken

| Repo | Stars / updated (measured 2026-12-08) | License | Rules adopted |
|---|---|---|---|
| greensock/gsap-skills (official) | 19,665 stars; push 2026-12-08; latest commit 2026-04-21 | MIT | All plugins free, do not generate `.npmrc` tokens; `useGSAP` + scope + contextSafe; matchMedia for reduced motion; performance Do/Don't; ScrollTrigger.batch; SplitText onSplit/autoSplit |
| motiondivision/ai-kit (official) | 163 stars; push 2026-12-08; v8.0.0 2026-11-28 | **No LICENSE file in the repo; paraphrase only** | CSS-or-Motion choice table; import rules; current useTransform syntax; AnimatePresence modes; reduced motion; performance and individual transforms; `visualDuration` + `bounce` springs |
| frankxai/awesome-motion-design-agent-skills | 342 stars; push 2026-12-08 | CC0-1.0 | Tool tiers (Tier 1: Motion/GSAP/Remotion/Playwright/ffmpeg; Tier 2: Rive/Lottie/anime/Theatre/three); snapshot dated 2026-08-03, older than today, use as a lead only |
| iart-ai/motion-skills (with web-animation-skills and webgl-animation-skills sub-packs) | 2,769 stars; push 2026-11-17 | MIT | Pack split idea: 60fps, accessible-animation, page-transition, svg-animation, three.js sub-skills; I read only the directory and README, details not adopted rule by rule |
| alchaincyf/huashu-motion | 3,533 stars; push 2026-12-08 | MIT | Read the directory structure only, nothing adopted (leans toward video/motion production rather than a web stack, out of scope here) |
| juliobsz/skills (awwwards skills) | 1,855 stars; push 2026-12-06 | MIT | "One signature moment + restraint elsewhere"; "every static frame is a poster"; "motion amplifies composition, it does not rescue it"; "default stack: GSAP + Lenis + OGL (three only for real 3D)"; scoring uses the Awwwards weights Design 40 / Usability 30 / Creativity 20 / Content 10 |
| oso95/scroll-world, nateherkai/scroll-craft | see 6.3 | MIT | Engineering approach for scroll-driven video |

Not found / could not confirm: the gsap/css-animations skill ranking on the skillselion platform (not visited this time; unverified); `MustBeSimo/web-design-studio` (`gh search` returned nothing; unverified).

---

## Sources

| # | URL | License | Verified | Short quote allowed (MIT/Apache/CC-BY/CC0 only) |
|---|---|---|---|---|
| 1 | https://www.npmjs.com/package/motion (registry query: motion, motion-v) | MIT | 2026-12-08 | Yes (metadata, factual) |
| 2 | https://github.com/motiondivision/motion/blob/main/CHANGELOG.md | MIT (repo) | 2026-12-08 | Yes, with attribution |
| 3 | https://github.com/motiondivision/ai-kit | No LICENSE file in repo | 2026-12-08 | No, paraphrase only |
| 4 | https://mcp.motion.dev | Service, terms unverified | 2026-12-08 (only from ai-kit mcp.json) | No |
| 5 | https://motion.dev/docs/react-transitions, react-animate-presence, react-use-scroll (via Context7 `/websites/motion_dev_react`) | Docs copyright Motion, license unverified | 2026-12-08 | No, paraphrase only |
| 6 | https://github.com/greensock/gsap-skills | MIT | 2026-12-08 | Yes, credit GreenSock |
| 7 | https://gsap.com/standard-license/ | GSAP Standard License | 2026-12-08 | No, restate only |
| 8 | https://gsap.com/docs/v3/Plugins/SplitText/, Flip/static.getState()/ (via Context7 `/websites/gsap`) | Docs, license unverified | 2026-12-08 | No, paraphrase only |
| 9 | https://www.npmjs.com/package/gsap, @gsap/react | GSAP Standard License | 2026-12-08 | No |
| 10 | https://github.com/juliangarnier/anime (README, v5.0.0 release) | MIT | 2026-12-08 | Yes, with attribution |
| 11 | https://github.com/darkroomengineering/lenis (README, releases) | MIT | 2026-12-08 | Yes, with attribution |
| 12 | https://www.npmjs.com/package/@react-spring/web ; https://github.com/pmndrs/react-spring | MIT | 2026-12-08 | Yes |
| 13 | https://www.npmjs.com/package/@formkit/auto-animate | MIT | 2026-12-08 | Yes |
| 14 | https://www.npmjs.com/package/@mdn/browser-compat-data (v8.1.12, 2026-12-03) | CC0-1.0 | 2026-12-08 | Yes (factual data) |
| 15 | https://react.dev/reference/react/ViewTransition | CC-BY 4.0 (react.dev content license; check the site footer, not verified page by page) | 2026-12-08 | Short quote with attribution (paraphrase only while the license is unverified per page) |
| 16 | https://www.npmjs.com/package/react (19.3.1 package contents checked) | MIT | 2026-12-08 | Yes |
| 17 | https://github.com/mrdoob/three.js/releases ; npm three, @react-three/fiber, @react-three/drei | MIT | 2026-12-08 | Yes |
| 18 | https://github.com/theatre-js/theatre | Apache-2.0 | 2026-12-08 | Yes |
| 19 | https://www.npmjs.com/package/@splinetool/runtime ; @splinetool/react-spline | Not declared on npm; unverified | 2026-12-08 | No |
| 20 | https://github.com/frankxai/awesome-motion-design-agent-skills | CC0-1.0 | 2026-12-08 | Yes |
| 21 | https://github.com/iart-ai/motion-skills ; iart-ai/web-animation-skills ; iart-ai/webgl-animation-skills | MIT | 2026-12-08 | Yes, with attribution |
| 22 | https://github.com/alchaincyf/huashu-motion | MIT | 2026-12-08 | Yes (not adopted) |
| 23 | https://github.com/juliobsz/skills | MIT | 2026-12-08 | Yes, with attribution |
| 24 | https://github.com/oso95/scroll-world ; https://github.com/nateherkai/scroll-craft | MIT | 2026-12-08 | Yes, with attribution |

Sources not retrieved or unverified: the skillselion ranking page, MustBeSimo/web-design-studio, the current signature of Motion `animateLayout` (seen only as existing in the CHANGELOG), the default reduced-motion behavior of AutoAnimate, the `@splinetool/*` licenses, the stable-release status of Firefox 159/162, the current `<model-viewer>` version, page-by-page confirmation of the react.dev content license, and the React version from which `ViewTransition` is stable.
