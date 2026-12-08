# Reviewing motion: how to check UI, web and video animation (checked 2026-12-08)

Motion can't be judged from code, and a single run at full speed hides most problems. An agent that writes animation should check it with the steps below and report what it saw, not "looks good".

## 1. Static checks (seconds)

```bash
npx github:Tommyapi/tommy-motion lint <dir> --json
```

Rules and why they exist:

| Rule | Severity | Catches |
|---|---|---|
| `reduced-motion-required` | error | the project animates but never reads `prefers-reduced-motion` (CSS media query, `useReducedMotion`, `MotionConfig reducedMotion`, `gsap.matchMedia`) |
| `no-transition-all` | warn | `transition: all` |
| `no-layout-animation` | warn | width/height/top/left/margin/padding in transitions or `@keyframes` |
| `ui-duration-too-long` | warn | UI transitions over 500 ms (CSS and JS configs; loops and scroll-scrubbed tweens are exempt) |
| `no-ease-in-entrance` | warn | `ease-in`, `power2.in`, `easeIn` on UI |
| `no-scale-from-zero` | warn | `scale(0)` / `scale: 0` starting points |
| `no-will-change-all` | warn | `will-change: all` or long lists |
| `expensive-property` | info | transitions on `box-shadow`, `filter`, `backdrop-filter` |
| `linear-ui-easing` | info | `linear` on movement (fine for spinners, progress, scroll-linked) |

Declarations inside `@media (prefers-reduced-motion: ...)` blocks are skipped. The linter is regex based on purpose so it runs on any stack without a build; read each finding before changing code.

## 2. Web and UI: look at it frame by frame

1. Record the interaction, then step through it. In Chrome DevTools open the Animations panel, set speed to 10% or 25%, and replay. Watch the first and last 3 frames: jumps at the start usually mean a missing `@starting-style` or a layer that is promoted late (add `will-change: transform` only then); jumps at the end mean the final state differs from the animated end value.
2. Headless check with Playwright, useful for agents. Sample the computed transform and opacity while the animation runs, in both motion modes:

```js
const page = await browser.newPage({ reducedMotion: 'no-preference' }); // then again with 'reduce'
await page.click('#open');
const samples = [];
for (let i = 0; i < 10; i++) {
  samples.push(await page.$eval('#panel', (el) => {
    const s = getComputedStyle(el);
    return [s.opacity, new DOMMatrix(s.transform).m41, new DOMMatrix(s.transform).a];
  }));
  await page.waitForTimeout(30);
}
```

   What to assert: values change over several samples (it animates), the last sample equals the target (it lands), there is no overshoot when none was intended, and under `reduce` the transform stays `none` while opacity still changes.
3. Interrupt it. Click open then close quickly, drag and reverse. A good animation reverses from where it is; a keyframe animation snaps back to the start.
4. Test on a real 120 Hz phone for gestures. A 60 Hz monitor hides roughness.
5. Run Lighthouse or the Performance panel once: no layout shift (CLS) from entrance animations, no long tasks during scroll.
6. Look again the next day or after a break. Fresh eyes catch timing that felt fine while you were building it.

Questions to answer in the report:
- Which elements move, in what order, for how long, with which curve?
- What happens with reduced motion on?
- What happens if the user interrupts it?
- Which numbers come from the tokens and which were chosen for this case, and why?

## 3. Video: contact sheets and side-by-side

1. Render, then extract frames at a fixed step and tile them:

```bash
ffmpeg -i out.mp4 -vf "fps=2,scale=320:-1,tile=6x5" -frames:v 1 contact.png
```

   Check: no frame where text is half on, half off for long; no two scenes that look the same; elements hold still after landing; the camera drifts.
2. If you are matching a reference video, put both side by side at the same frame numbers and compute a difference score per frame. Use the score to sort the worst frames for a look, not as pass/fail; a difference around 10-30 is normal noise, above about 40 usually means a wrong shape, color or beat (motion2code's working range).
3. Beat sync: check that cut frames equal `tommy-motion beats` output, and that the sound peak lands 0 or 1 frame after the visual hit.
4. Text: every line stays at least `tommy-motion readtime` on screen; nothing sits outside the platform safe area.
5. Watch at full speed with sound once, then at 0.25x without sound.

Common failures to look for:
- All elements enter at the same time or with the same ease.
- Text flickers because two tweens write the same property.
- Dropped or doubled frames when the composition fps differs from the source footage.
- A transition on every cut, or the same transition every time.
- Idle loops (breathing, floating) that keep moving after the element landed.

## 4. Get a second opinion that is not you

The model that wrote the animation is the worst judge of it. If you can, give the contact sheet or a short screen recording, the reference, and the brief to a fresh session with no access to your reasoning, and ask it to score timing, easing, choreography and polish against the reference. Report how many reviews passed and failed, not only the passing one.
