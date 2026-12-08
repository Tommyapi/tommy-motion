---
name: tommy-motion
description: Motion design for coding agents, distilled from the best public sources (Emil Kowalski, Material 3, Carbon, Fluent, LottieFiles, transitions.dev numbers, GSAP and Motion official skills, HyperFrames, Remotion, motion2code). Covers product UI micro-interactions, web page motion (scroll, page transitions, 3D), motion graphics for video, and video editing motion (cuts, transitions, beat sync, speed ramps, captions). Use when the task involves animation, transitions, easing, springs, micro-interactions, scroll effects, GSAP, Motion/framer-motion, CSS animations, View Transitions, Lottie, Rive, Remotion, HyperFrames, kinetic typography, explainer videos, motion graphics, video editing pace, or when someone says 动效, 动画, 转场, 微交互, 缓动, 弹簧, 卡点, 剪辑节奏, 字幕动画.
---

# tommy-motion

Most motion that agents write fails the same way: everything fades up with the same ease, durations are too long, layout properties animate, reduced motion is ignored, and every element enters at once. This skill gives you the numbers and rules that the best practitioners agree on, plus tools that check your output.

## Step 1: name the job

Pick one row. Each row has its own reference file; read it before writing code.

| Job | Examples | Read |
|---|---|---|
| Product UI | button press, menu, modal, drawer, toast, tabs, list add/remove, drag | `references/ui-motion.md` |
| Web page motion | scroll reveals, scroll-scrubbed video, page transitions, hero, 3D, library choice | `references/web-stack.md` |
| Motion graphics video | explainer, product promo, kinetic type, logo reveal, data viz video | `references/video-motion.md`, `references/recipes.md` |
| Video editing motion | cuts, transitions, beat-synced edits, speed ramps, punch-ins, captions, talking-head pace | `references/editing.md` |
| Checking any of the above | review a diff, a page, a rendered video | `references/review.md` |

Also in this folder: `tokens/tokens.json` (curated tokens), `tokens/reference.json` (every value from Material 3, Carbon, Fluent, Emil Kowalski, transitions.dev, LottieFiles, with its URL), `tokens/tokens.css` (the same as CSS variables, springs baked into `linear()`), and `assets/ui-kit.css` (copy-paste CSS for press, tooltip, popover, dialog, drawer, toast, tabs, accordion, list, switch and shake, each with a reduced-motion fallback).

## Step 2: decide whether it should move at all

How often a person sees the animation decides how much of it there should be.

- Keyboard-triggered, or seen 100+ times a day (command palette, shortcuts, context menu): no animation.
- Tens of times a day (hover, tab switch, row hover): opacity or color only, 100-150 ms.
- Occasional (modal, drawer, toast, popover): the standard numbers below.
- Rare (onboarding, success, celebration): this is where bounce and longer reveals belong.

If removing the animation loses nothing (no feedback, no sense of where something came from, no state change), delete it.

## Step 3: use these defaults unless the reference says otherwise

| What | Duration | Easing |
|---|---|---|
| Press feedback, scale 0.97 | 120 ms | `--ease-out` (0.23, 1, 0.32, 1) |
| Hover in / out | 100 / 160 ms | `ease` or `--ease-out` |
| Tooltip in / out | 150 / 50 ms, 80 ms delay | ease-out, scale from 0.98 |
| Dropdown, popover | 250 open / 150 close | ease-out, scale from 0.97, origin at the trigger |
| Modal | 250 open / 150 close | ease-out, scale from 0.96, centered |
| Toast | 350 in / 250 out | ease-out, 16 px from the edge it lives on |
| Edge drawer, sheet | 500 ms | `--ease-drawer` (0.32, 0.72, 0, 1) |
| Tab indicator, accordion | 250 ms | `--ease-out-smooth` (0.22, 1, 0.36, 1) |
| Full page transition | 400-600 ms | ease-in-out |
| Stagger step (product UI) | 30-80 ms, whole group under 300 ms | |
| Reduced-motion fallback | 150 ms opacity | ease |

Why these: exits are 60-75% of the entrance because people care about what arrives, not what leaves. UI stays under 300 ms except large surfaces (modal, drawer, toast) because anything longer makes the interface feel slower than the work. Sources and the alternatives each design system uses are in `references/ui-motion.md` section 2.

Springs (Material 3 values, converted for web libraries with mass 1):

| Token | Stiffness / damping | Use |
|---|---|---|
| `spring.default` | 700 / 47.6 (ratio 0.9) | most movement |
| `spring.fast` | 1400 / 67.4 | small, quick elements |
| `spring.expressive` | 380 / 31.2 (ratio 0.8) | larger, friendlier movement |
| `spring.bouncy` | 800 / 33.9 (ratio 0.6) | toggles, drag release, delight |
| `spring.effects` | 1600 / 80 (ratio 1) | opacity, color, never bounces |
| `spring.release` | duration 0.5 s, bounce 0.2 | gesture release, seed with the release velocity |

Bounce only where force was applied (a drag release, a throw). The same sheet closed by a button gets no bounce.

## Step 4: pick the engine (web)

Use the lightest thing that does the job:

1. CSS first: transitions, `@starting-style` for enter states, `transition-behavior: allow-discrete` for `display`/`overlay`, `linear()` for spring curves, scroll-driven animations (`animation-timeline: view()`), View Transitions for page and state changes.
2. Motion (`motion/react`, v15) when the animation must be interruptible, follow a gesture, animate exit before unmount (`AnimatePresence`), or animate layout changes (`layout`, `layoutId`). Springs as `{ type: "spring", visualDuration, bounce }`. Put `<MotionConfig reducedMotion="user">` at the root.
3. GSAP (3.15, all plugins free) for timelines, scroll-pinned storytelling (ScrollTrigger), SVG drawing and morphing, text splitting (SplitText), FLIP. In React use `useGSAP` with a `scope`. Use `gsap.matchMedia()` for reduced motion.
4. Three.js / R3F only when you need real 3D. A video or Lottie is cheaper.

Don't let two engines write the same property on the same element. Versions and code for each are in `references/web-stack.md`.

## Step 5: video motion rules that matter most

- Easing is cast by role: long ease-out tail for entrances, ease-in-out for camera moves, accelerate for exits. One curve for everything is the clearest sign of generated motion.
- Every shot gets a slow camera drift (scale 1.00 to about 1.05 over the shot). Once an element lands, it holds still. No idle bobbing loops.
- Transitions need a reason inside the frame. Use 3-5 kinds per film. Hard cuts at most a third of scene changes.
- Beat sync: cut frame for beat i is `round(i * fps * 60 / BPM)`. Compute each beat from its index; adding a rounded step drifts (2 frames by beat 32 at 128 BPM). Run `tommy-motion beats`.
- Readable text: 0.5 s + 0.3 s per word, last line at least 2 s; 3-7 English words or 4-12 CJK characters per screen. Run `tommy-motion readtime`.
- Vertical 1080x1920 safe area for text: y 288-1248, x 120-888.
- Remotion `spring()` defaults (damping 10, stiffness 100) give a damping ratio of 0.5, which is playful. For business work raise damping to 14-17.
- Before you write a video brief, turn every adjective into a number and list the defaults you will not use (black background with floating blobs, glow everywhere, three cards in a row, fade-up on everything, logo in the corner).

Recipes for 71 common moves (title reveals, logo stings, counters, charts, transitions, edits) are in `references/recipes.md`.

## Step 6: reduced motion

Reduce, don't delete. Under `prefers-reduced-motion: reduce`, replace movement, scale, parallax and bounce with a short opacity change. Keep state feedback. Collapse stagger. Gesture tracking stays because the user is making that motion. The `* { animation-duration: 0.01ms !important }` blanket alone is not enough: it also removes the cues that tell people something changed.

## Step 7: check your work

Run these before you say the motion is done:

```bash
npx github:Tommyapi/tommy-motion lint src/             # anti-patterns: transition: all, layout props, missing reduced motion, slow UI, ease-in, scale(0)
npx github:Tommyapi/tommy-motion spring --preset default   # spring -> CSS linear() + the duration that goes with it
npx github:Tommyapi/tommy-motion beats --bpm 120 --fps 30  # beat-synced cut frames
npx github:Tommyapi/tommy-motion readtime "your caption" --fps 30
```

Then look at it the way `references/review.md` describes: step through frames, play it at quarter speed, test with reduced motion on, and for video build a contact sheet and compare it side by side with the reference.

## The mistakes to avoid

1. `transition: all`. List the properties.
2. Animating `width`, `height`, `top`, `left`, `margin`, `padding`. Use `transform`, or FLIP / `layout`.
3. `ease-in` on UI. It is slow at the moment the user is watching.
4. Entering from `scale(0)`. Start at 0.95-0.97 with opacity.
5. Popovers scaling from the center. Set `transform-origin` to the trigger. Modals are the exception.
6. Keyframes on things that get re-triggered or dragged. They restart from zero; transitions and springs carry velocity.
7. Stagger on menus, lists and anything used all day.
8. The same delay, distance and duration for every staggered item.
9. Animating the parent in and then staggering its children.
10. Hover effects without `@media (hover: hover) and (pointer: fine)`.
11. Springs that lag behind a finger. While the pointer is down, move 1:1.
12. Dismiss decided by distance only. Add a velocity check (about 0.11 px/ms).
13. Charts and numbers re-animating from zero on every render.
14. The same fade-up on every section of a page.
15. One easing curve for every element in a video.
16. No reduced-motion path, or a reduced-motion path that removes all feedback.

## Credits

Distilled from public work by Emil Kowalski (emilkowalski/skills, MIT), Google Material 3 tokens (Apache-2.0), IBM Carbon (Apache-2.0), Microsoft Fluent UI (MIT), LottieFiles motion-design-skill (MIT), transitions.dev (numbers only), GreenSock gsap-skills (MIT), Motion ai-kit, HeyGen HyperFrames (Apache-2.0), Remotion skills, motion2code (MIT), charlie947 motion-graphics-skills (MIT), video-talkcraft (concepts only), OpenMontage (concepts only), Rauno Freiberg and Josh W. Comeau essays. Each reference file lists its sources with licenses and the date they were checked.
