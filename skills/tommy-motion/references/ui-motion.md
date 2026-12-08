# Product UI motion: principles and numbers (checked 2026-12-08)

Scope: product-UI motion (buttons, menus, modals, drawers, toasts, tabs, lists, gestures). Not cinematic, video or scroll-driven sites.
Companion files: `tokens/tokens.json` (curated set the CLI and CSS use) and `tokens/reference.json` (every value with its source URL, or tagged tommy-default).
Source tags used below: [EK] emilkowalski/skills (MIT) · [EKb] emilkowal.ski blog · [TD] transitions.dev agent data · [LF] LottieFiles/motion-design-skill (MIT) · [M3] Material 3 source tokens (Apache-2.0) · [CB] IBM Carbon tokens (Apache-2.0) · [FL] Fluent 2 tokens (MIT) · [RF] Rauno Freiberg essay · [JC] Josh Comeau · [HIG] Apple HIG · [KZ] kylezantos/design-motion-principles (MIT) · [T] tommy-default (our judgment, reason given).

Where sources disagree the disagreement is stated, then one default is picked.

---

## 1. When NOT to animate (frequency x purpose)

Decide before touching easing. Frequency = how often one user meets it. Purpose = what breaks if it is instant.

| Frequency | Purpose present (feedback, spatial continuity, state change, prevents a jarring jump) | No clear purpose (decoration) |
|---|---|---|
| Keyboard-triggered, or 100+/day (command palette, shortcuts, arrow-key list nav, app switcher, context menu) | No animation. Instant. [EK][EKb][RF] A press-state or a brief highlight blink is still fine; the menu itself does not animate in. | Delete |
| Tens/day (hover, tab switches, list rows, in-app route changes) | Reduce to opacity/color only, 100-150ms [EK remove-animations; HIG: "avoid adding motion to UI interactions that occur frequently"] | Delete |
| Occasional (modal, drawer, toast, popover, accordion) | Standard animation, section 2 numbers | Delete or fade only |
| Rare/first time (onboarding, success moment, empty state, celebration) | Delight allowed (this is the budget for bounce, confetti, long reveals) [EK][EKb] | Allowed, keep under 1.2s [LF] |

Rules that fall out of it:
- Rauno removed motion from his keyboard-heavy bookmarking tool after a few days because "snappier" motion still felt like waiting. The fix was deleting motion, not speeding it up. [RF]
- Raycast opens with no animation; macOS context menus appear instantly but fade out, and the chosen item blinks the accent color first. Appear fast, leave gracefully. [RF][EKb]
- Functional data (charts, tables, numbers) should not re-animate on every mount or refresh. Animate only a real change of value. [EK remove-animations]
- Spinner/skeleton for operations that finish in under ~300ms reads as a glitch. [EK remove-animations]
- Apple: motion must never be the only carrier of important info, and people must be able to cancel/interrupt it. [HIG]

## 2. Duration table (ms)

All numbers are for 60fps UI on desktop-size distances. "Pick" is the default used in tokens/reference.json.

| Element / interaction | Range from sources | Pick | Who says |
|---|---|---|---|
| Keyboard action | 0 | 0 | [EK][RF] |
| Press feedback (scale 0.97) | 100-160 (EK), 120-180 (LF), checkbox box 150 (TD) | 120 | [EK][LF][TD] |
| Hover in | under 100 (LF); 70-110 (Carbon fast-01/02 "micro-interactions") | 100 | [LF][CB] |
| Hover out | 150-200 (LF: slower exit looks polished) | 160 | [LF], pick = [T] |
| Tooltip in / out | 125-200 (EK); in 150, out 50, delay 80 (TD); 80-120 (LF) | in 150 / out 50 | [EK][TD][LF] |
| Subsequent tooltip (one already open) | 0 delay, 0 animation | 0 | [EK][EKb] |
| Dropdown / select / popover open | 150-250 (EK), 250 (TD) | 250 open / 150 close | [EK][TD] |
| Modal open | 200-500 (EK), 250 (TD), 300-400 (LF), Carbon moderate-02 240 "toast/expansion" | 250 open / 150 close | [EK][TD][LF][CB] |
| Drawer / sheet, edge-attached | 500 with (0.32,0.72,0,1) | 500 | [EK] gestures (Vaul/iOS curve) |
| Drawer, small floating | about 200 | 200 | [EK] |
| Side panel reveal (large travel) | open 400 / close 350 (TD); Carbon slow-01 400 "large expansion" | 400 / 350 | [TD][CB] |
| Toast in / out | Sonner 400 with `ease` (EK); 350 / 250 (TD) | 350 / 250 | [EK][TD] |
| Tabs indicator slide | 250 (TD); 250 clip-path (EK recipe) | 250 | [TD][EK] |
| Accordion | 200 (EK recipe), 250 (TD) | 250 | [EK][TD] |
| Toggle thumb | 120-180 (LF), 350 with slight overshoot (TD) | 200 default, 350 only if you want the springy TD feel | conflict: [LF] vs [TD]; pick = [T] |
| Icon swap (crossfade + 2px blur) | 250 | 250 | [TD] |
| Text/status swap in place | 150 (4px move, 2px blur) | 150 | [TD] |
| Page / step slide | 250 with 8px travel (TD); 400-600 full page (LF) | 250 in-app step, 450 full page | [TD][LF]; 450 = [T] midpoint |
| Skeleton to content reveal | 400 | 400 | [TD] |
| Success check | 500 | 500 | [TD] |
| Error shake | 300-400, 2-3 oscillations, +/-10-15px (LF); TD uses 80+60ms segments at 6px | 300 total | [LF][TD] |
| Hold-to-confirm fill | 2000 linear, release 200 ease-out | 2000 / 200 | [EK] |
| Marketing / explanatory | "can be longer"; dramatic reveal 600-1200 | 800 | [EK][LF] |
| Ambient loops | 2000-20000; spinner 1000-1500/rev; skeleton sweep 1500-2000 | - | [LF] |

Governing rules:
1. UI stays under 300ms. Documented exceptions: modals/drawers/sheets (to 500), toasts (350-400). [EK][EKb]. Note TD's panel (400) and toast (350) sit above this line; they are large-travel surfaces, consistent with the exception.
2. Exit is shorter than enter: 65-75% of entrance [LF]. Observed in TD data: modal 250/150 (60%), dropdown 250/150, toast 350/250 (71%), tooltip 150/50.
3. Slow where the user is deciding, fast where the system responds (hold 2s, release 200ms). [EK]
4. Distance scaling: 50px 0.8x, 100px 1.0x, 200px 1.3x, 400px 1.6x, full screen 1.8-2.0x [LF]. For container resize derive from the delta and clamp: clamp(150ms, delta_px/500 s, 270ms) [EK choreograph].
5. Reference scales if you need a vocabulary: Carbon 70/110/150/240/400/700 [CB]; Fluent 50/100/150/200/250/300/400/500 [FL]; Material 3 50-1000 in steps (short1-4 50-200, medium1-4 250-400, long1-4 450-600, extra-long 700-1000) [M3]. All three agree the default "small change" is 150ms.
6. Perceived speed beats measured: 180ms dropdown feels more responsive than 400ms; a faster spinner makes loading feel shorter. [EK][EKb]
7. Personality scaling [LF]: Playful 150/250/400, Premium 350/500/800, Corporate 200/300/450, Energetic 100/180/300 (quick/standard/slow). Pick one personality per product, not per component.

## 3. Easing and springs

### 3.1 Decision order (Emil)
- Enter or exit screen: ease-out. Move/morph while on screen: ease-in-out. Hover/color: `ease`. Constant (marquee, progress, hold fill): linear. Default: ease-out. [EK]
- Never ease-in for UI: it is slow at the start, the exact moment the user is watching. A 300ms ease-in dropdown feels slower than a 300ms ease-out one. [EK][EKb]
- Built-in CSS keywords are too weak; use a stronger custom curve. [EK][EKb]

Conflict: Material/Carbon/LF use accelerate (ease-in-like) curves for exits; Emil and transitions.dev use the same ease-out for close. Default: use ease-out for both open and close of anchored UI (popover, modal, toast), and reserve accelerate curves for elements that leave permanently and travel far (full panels, page exits) at 150-250ms. [T]

### 3.2 Curve table

| Role | cubic-bezier | Source |
|---|---|---|
| Strong ease-out (default enter/exit, buttons, popovers) | 0.23, 1, 0.32, 1 | [EK] |
| Smooth-out (TD's single house curve, nearly all surfaces) | 0.22, 1, 0.36, 1 | [TD] |
| Strong ease-in-out (on-screen movement, tab indicator) | 0.77, 0, 0.175, 1 | [EK] |
| iOS drawer / sheet (steep start, 500ms) | 0.32, 0.72, 0, 1 | [EK] |
| Small floating drawer | 0.165, 0.84, 0.44, 1 | [EK] |
| M3 standard (on-screen, utilitarian) | 0.2, 0, 0, 1 | [M3] |
| M3 standard decelerate / accelerate | 0, 0, 0, 1 / 0.3, 0, 1, 1 | [M3] |
| M3 emphasized decelerate (entrances) | 0.05, 0.7, 0.1, 1 | [M3] (LF lists this as "MD3 Emphasized") |
| M3 emphasized accelerate (exits) | 0.3, 0, 0.8, 0.15 | [M3] |
| Carbon productive standard / entrance / exit | 0.2,0,0.38,0.9 / 0,0,0.38,0.9 / 0.2,0,1,0.9 | [CB] |
| Carbon expressive standard / entrance / exit | 0.4,0.14,0.3,1 / 0,0,0.3,1 / 0.4,0.14,1,1 | [CB] |
| Fluent decelerate min/mid/max | 0.33,0,0.1,1 / 0,0,0,1 / 0.1,0.9,0.2,1 | [FL] |
| Fluent accelerate min/mid/max | 0.8,0,0.78,1 / 1,0,1,1 / 0.9,0.1,1,0.2 | [FL] |
| Fluent easy-ease / easy-ease-max | 0.33,0,0.67,1 / 0.8,0,0.2,1 | [FL] |
| Soft overshoot (badge pop) | 0.34, 1.36, 0.64, 1 | [TD] |
| Toggle overshoot | 0.34, 1.35, 0.64, 1 | [TD] |
| Strong overshoot (like pop) | 0.34, 1.96, 0.64, 1 | [TD] |
| Hover-out snap-back (avatar row) | 0.34, 3.85, 0.64, 1 | [TD] |
| Hold fill / progress / shimmer / spinner | linear | [EK][TD][LF] |

Read-the-room notes: LF labels `0.25,0.1,0.25,1` "Apple HIG"; that is the CSS `ease` keyword and it is not documented as an Apple value, so do not cite it as Apple's. Apple's HIG motion page contains no numeric timing at all (checked 2026-12-08). [HIG]

### 3.3 Springs
When: drag with momentum, anything the user can interrupt, "alive" elements, decorative pointer tracking. Not for opacity/color (CSS ease is fine, and CSS cannot do springs on the compositor path; JS springs can stutter when the main thread is busy). [EK][JC]

| Name | Values | Source / note |
|---|---|---|
| Default UI spring | Apple-style: damping ratio 1.0 (no bounce), response 0.3-0.4s. On web with mass 1: stiffness ~322, damping ~35.9 (response 0.35) | ratio/response from [EK apple-design]; conversion k=(2pi/response)^2, c=2*zeta*sqrt(k) is ours |
| Momentum spring (after a flick/throw) | ratio ~0.8, same response; web damping ~28.7 | [EK apple-design] |
| Motion/Apple duration API | `{type:"spring", duration:0.5, bounce:0.2}`; keep bounce 0.1-0.3, 0 for most UI | [EK] |
| Physics form | `{mass:1, stiffness:100, damping:10}` (decorative pointer-follow) | [EK] |
| Gesture release | duration 0.5, bounce 0.2, seeded with release velocity | [EK gestures] |
| M3 standard spatial default/fast/slow | stiffness 700/1400/300, damping ratio 0.9 (web damping 47.6/67.3/31.2) | [M3] StandardMotionTokens |
| M3 expressive spatial default/fast/slow | stiffness 380/800/200, ratio 0.8/0.6/0.8 (web damping 31.2/33.9/22.6) | [M3] ExpressiveMotionTokens |
| M3 effects (opacity, color) default/fast/slow | stiffness 1600/3800/800, ratio 1.0 (never bounces) (web damping 80/123.3/56.6) | [M3] both schemes identical |
| LF "Apple Spring" | stiffness 300, damping 20 | [LF], attribution to Apple unverified |
| LF ranges | very stiff 400+/25-30; standard 250-350/18-24; bouncy 150-250/10-15; very bouncy 100-200/5-10; gentle 100-150/20-25 | [LF] |

Rules:
- Bounce only where force was applied (drag release, throw). The same sheet closed by a button gets 0 bounce. Smaller elements need more bounce to read the same. [EK gestures]
- A "weird" spring is usually fixed by raising damping. [EK gestures]
- Damping ratio 1 = fastest settle without oscillation; below 1 oscillates. [LF][JC: friction is what removes bounce]
- Overshoot budget by context: success 5-10%, feedback 2-5%, celebration 15-25%, error 0, premium 0. [LF]
- Springs keep velocity when retargeted; keyframes restart from zero. [EK][EKb][RF "interruptibility"]

## 4. Choreography

1. One entrance per container. If the panel slides in, its children are already there; never animate parent entrance and stagger children. [EK choreograph]
2. No stagger on high-frequency or keyboard UI (dropdown items, menus, command palettes, tab content, list rows). [EK choreograph]
3. Product-UI stagger: 30-80ms between items, total under ~300ms; stagger only the first handful of a long list. Marketing/first-run: 100-150ms steps on 0.5-0.6s entrances. [EK]. LF is looser (standard 50-100ms, total under 500ms, "MUST" under 500); use EK's tighter numbers for product UI.
4. Uniform stagger is a tell: vary delay, distance and duration by importance (lead moves most, support less, decoration fades only; shrinking gaps read organic). [EK]
5. Cast roles first: Lead (moves first, travels most), Support (follows, smaller), Decoration (fade only or nothing), Static. Several leads = hierarchy problem, not a motion problem. [EK]
6. Relationships between two moving things: together (same object/moment), sequence (only if overlap looks broken: pass-through, two dense views), overlap (stagger), carry (animate the parent). Start the second move just before the first ends so a queue reads as one gesture. [EK]
7. Leaving elements stop occupying layout immediately so siblings close the gap while it fades (popLayout). [EK]
8. Direction follows the mental model: forward moves content left (new enters from right), back the reverse; an element exits the way it entered (Sonner toast enters from bottom, swipe-down dismisses). [EK][EKb][RF spatial consistency]
9. Exits are simultaneous, shorter, simpler; never reverse-stagger a close. [EK]
10. Sub-animations of one component share a timing family and easing family (drawer opening 500ms then resizing 200ms reads as two objects). [EK]
11. Overlap guide [LF]: 0% methodical, 25% brisk (standard), 50% fluid, 75% rapid. Shared origin: closer elements first. 1/3 rules: nothing travels more than 1/3 of the screen without an intermediate keyframe; with 3+ animated items at most 1/3 move at once. [LF]
12. Occlusion/layer order: lead layer moves first and farthest; parallax depth foreground 1.0x, mid 0.5x, background 0.2x [LF]. Item that must not pass through another: show the front face only when the item has almost landed (delay, not full sequence). [EK]
13. Attention loops (idle hint): first run after ~2.5s, repeat every ~6s, stop during interaction. [EK]
14. Leave 100-200ms of stillness after a sequence resolves. [LF]
15. Shared element / morph: do it with one element changing shape (FAB to menu, icon to check) rather than two crossfading; morph curve may overshoot on open and not on close (TD plus-menu: open 350ms with 0.34,1.25,0.64,1; close 250ms with smooth-out). [TD]

## 5. Gestures and interruptibility

Two phases (Emil gestures): while the pointer is down the element IS the pointer (1:1, no easing, no spring); on release physics takes over.
- Track phase: write `transform` on the dragged element directly (not a CSS variable on a parent: it recalculates all children; this made Vaul laggy past ~20 items). No React state per pointermove. [EK]
- Edges: rubber-band, not a wall. Motion `dragElastic` ~0.2; friction rises the further past the edge. [EK]
- Release: spring seeded with release velocity. Fixed-duration ease makes every fling land the same and reads fake. [EK][HIG-adjacent: Apple "Designing Fluid Interfaces", via EK apple-design]
- Dismiss on distance OR velocity: distance ~40-50% of travel, or velocity above ~0.11 px/ms (|distance|/elapsed ms). A flick must be enough. [EK]
- Snap-back is fast; slow snap-back reads as the UI arguing with you. [EK]
- When a gesture reverses, blend velocity instead of hard-cutting animations (avoid the "brick wall"). Decompose 2D motion into independent X and Y springs. [EK apple-design]
- Respond at once, then animate: for a pinch, apply the scale delta immediately and only animate past a threshold; a 0-to-1 animation after a threshold feels dead. [RF]
- Trigger timing by cost: lightweight overlays can trigger during the swipe; destructive actions (dismissing an app) only on release, regardless of distance. [RF]
- Pointer capture once dragging starts; ignore extra touch points after the drag begins; hit targets at least 44x44px (extend with an invisible ::before); set `touch-action` on the drag axis; mark interactive children inside a drawer as no-drag. [EK]
- Never use keyframes on anything a gesture can touch. Transitions and springs only. [EK]
- Turn transitions off while the finger is down (`data-swiping { transition: none }`). [EK]
- Derive linked values (overlay opacity, page scale) from the drag progress value; do not run separate animations that drift on interruption. [EK]
- Show what the finger hides (loupe, enlarged key); do not cancel a slider drag when the finger leaves the track. [RF]
- Release-phase bounce 0.1-0.3, only for drag. Hold-to-confirm: linear fill for the hold, 200ms ease-out snap back on early release. [EK]
- Interruptibility is the point: users must be able to catch a closing sheet; iOS Settings pushes that cannot be interrupted feel worse than the App Switcher. [RF][EK]

## 6. Performance

- Animate `transform` and `opacity` only (compositor, skips layout/paint). Documented exceptions: `clip-path`, measured-height accordions. Never animate width/height/top/left/padding/margin casually. [EK]
- Never `transition: all`; list exact properties. [EK][TD scanner rule transition-all]
- CSS animation of transform/opacity stays smooth while the main thread is busy; JS (rAF) animation drops frames under load. CSS for predetermined motion, JS/springs for dynamic and interruptible. Vercel's dashboard tab animation fixed this by moving from shared-layout JS to CSS. [EK]
- Motion library: `x`/`y`/`scale` shorthand is hardware-accelerated from motion 14.2; before that use the full `transform` string. Layout animations, drag inertia, `onUpdate`/`transformTemplate` and per-frame motion values stay on the main thread. [EK performance rules]
- WAAPI for programmatic motion with CSS performance. [EK]
- Animated blur under 20px (Safari is the slow one); keep to ~2px for masking. [EK][TD blur tokens 2/3/8px]
- `will-change: transform` only after you see a 1px jump at motion start, not preemptively. [EK performance-cheatsheet]
- Do not re-render React per frame; write to `ref.current.style`. Virtualize long lists. [EK performance-cheatsheet]
- Hover animations behind `@media (hover: hover) and (pointer: fine)` (touch fires phantom hovers). [EK]
- `@starting-style` for CSS enter states instead of a mounted flag effect. [EK]
- Pause toast timers when the tab is hidden; pause ambient loops off-screen. [EK Sonner principles][T]
- Use `font-variant-numeric: tabular-nums` so changing numbers do not jitter. [EK ui-cheatsheet]
- Test on a real 120Hz phone; a 60Hz monitor hides opacity roughness. [EK gestures]

## 7. Accessibility (prefers-reduced-motion)

Principle: reduce, do not remove. Drop movement, parallax, scale, bounce, stagger delays, looping decoration. Keep opacity and color changes that carry meaning. [EK][EK apple-design][HIG]

Correct degradation:
```css
@media (prefers-reduced-motion: reduce) {
  .panel { transform: none; transition: opacity 150ms ease; }   /* slide becomes fade */
  .item  { animation: fade 150ms ease both; animation-delay: 0ms; } /* stagger collapses */
}
@keyframes fade { from { opacity: 0; } }
```
- Slide/spring/parallax becomes a short opacity crossfade; elastic/overshoot removed. [EK apple-design]
- Choreography collapses: delays and movement dropped, group appears together; if the sequence is the explanation, jump between frames. [EK choreograph]
- Gestures: tracking stays (the user makes that motion); momentum flings, bounce and decorative motion around the gesture are removed; settle with a short opacity/position change. [EK gestures]
- Do not use the `* { animation-duration: 0.01ms !important }` blanket as the only strategy; it removes functional state cues. [KZ] shows that snippet, and also its own test: if removal breaks understanding, the motion is functional and needs a non-motion alternative. [KZ]
- Never convey information by motion alone; supplement with text/haptics/sound. [HIG]
- Ambient loops must be pausable; avoid full-screen zoom/spin/parallax (vestibular triggers). [KZ]
- Under reduced motion `focus` movement must still occur immediately; focus ring 150ms scale/opacity is fine. [LF][EK remove-animations: focus timed after motion]
- Tick: test with the OS setting on, and complete every task with animation off. [KZ]

## 8. Anti-patterns (each with the reason)

1. `transition: all` - animates layout properties and unintended ones; list properties. [EK]
2. Entering from `scale(0)` - looks like it appears from nothing; start at 0.9-0.97 plus opacity. [EK][EKb]
3. `ease-in` on UI - slow exactly when the eye is watching; reads sluggish. [EK]
4. Animating keyboard-triggered UI - repeated hundreds of times, feels delayed and detached from keys. [EK][RF]
5. Popover scaling from center - ignores the trigger; set transform-origin to the trigger (modals stay centered). [EK]
6. Keyframes on rapidly retriggered or gesture-touched elements - restart from zero, cause jumps; use transitions/springs. [EK][EKb]
7. Stagger on every list - the Nth use of the day becomes a queue; one entrance per container. [EK][KZ]
8. Uniform stagger (same delay/distance/duration) - metronome feel; vary by role. [EK]
9. Parent entrance plus staggered children - user waits through two layers. [EK]
10. Hover scale on everything (`hover:scale-105` on grids) - hover is tens of times a day; color/opacity only. [EK][KZ]
11. Bouncy springs on utility actions (dropdown, toggle, settings) - bounce reads playful in a productivity tool. [KZ][EK]
12. Pulsing/breathing/glowing indicators with `infinite` - constant peripheral pull; run once or static. [KZ][EK]
13. Blur-on-enter for every element - blur is for masking one imperfect crossfade, not a page-wide effect (blur everywhere also costs perf). [KZ][EK]
14. Same fade-up on every section/scroll reveal - visitor sees it per section, per visit; holds content back from fast scrollers. [EK][KZ]
15. Charts/numbers re-animating from zero on every mount - decoration over functional data. [EK]
16. Same enter and exit speed - exit should be about 65-75% of enter; users care what appears. [LF][EK]
17. UI animation over 300ms outside modal/drawer/toast - interface feels slower than the work. [EK]
18. Hover animation without `(hover:hover) and (pointer:fine)` gate - fires on tap on touch devices. [EK]
19. Animating width/height/top/left - triggers layout and paint each frame. [EK]
20. Driving child transforms through a parent CSS variable during drag - recalcs all descendants. [EK]
21. Spring (or trailing transition) while the finger is down - element lags the finger "like syrup". [EK]
22. Hard stop at a drag boundary - feels like a wall; use friction. [EK]
23. Distance-only dismiss threshold - flicks feel ignored; add velocity. [EK]
24. Dropping animation without removing its hidden start state (`opacity:0`, `initial`) - the element stays invisible. [EK remove-animations]
25. Mixed directions in one entrance, or Next and Back sliding the same way - contradicts the action. [LF][EK]
26. Skipping a loading indicator wait on fast operations (spinner flashes under 300ms) - reads as a glitch. [EK]
27. Reduced motion implemented as "delete everything" or ignored entirely - removes functional cues, or harms vestibular users. [EK][HIG]
28. Bounce on close-by-button, or on large heavy elements - no force was applied / mass mismatch. [EK gestures]
29. Judging feel from code or one run at full speed - scrub slow-motion and frame by frame, review next day. [EK]

## 9. Per-pattern recommended parameters

Defaults assume the Corporate personality and the `smooth_out` (0.22,1,0.36,1) curve unless stated. Values: [TD] unless noted; [EK] where noted.

| Pattern | Open / enter | Close / exit | Motion | Notes |
|---|---|---|---|---|
| Button press | 120ms ease-out | release 120-160ms | scale 0.97 on `:active` (0.95-0.98) | [EK] No hover gate for `:active`. Premium: 0.98 / 80+150ms with no overshoot [LF] |
| Hover (button/card/link) | 100ms | 160ms | color/opacity; card lift max 1-2px or scale 1.01-1.02 | [LF]; gated by hover media query [EK] |
| Tooltip | 150ms, delay 80ms | 50ms | opacity + scale from 0.98, origin at trigger | next tooltip: 0 delay, 0 anim [EK][TD] |
| Dropdown / menu / popover / select | 250ms | 150ms | opacity + scale from 0.97 (close to 0.99), origin = trigger; [EK] says scale 0.95 over 200ms | stagger items: none. Keyboard open: none |
| Modal / dialog | 250ms | 150ms | opacity + scale from 0.96, origin center; backdrop opacity same duration | [TD][EK]; LF sequence adds content fade at +150-200ms but EK says no staggering inside |
| Drawer / sheet (edge) | 500ms (0.32,0.72,0,1) | 500ms or 350ms | translateY/X 100% | drag: spring with release velocity, flick dismiss 0.11 px/ms [EK] |
| Side panel (in container) | 400ms | 350ms | slide up to 100px + 2px blur + opacity | [TD] |
| Toast | 350ms | 250ms | enter from bottom edge 16px + opacity + scale 0.97 + 2px blur | [TD]; Sonner 400ms `ease` [EK]; exit same axis as entry; swipe along that axis; remaining toasts shift 200ms ease-in-out [LF]. Stack: open 350, close 250, peek 12px, depth scale 0.06 per level [TD banner-stacking] |
| Tab switch (indicator) | 250ms | - | indicator slides (0.22,1,0.36,1) or clip-path with in-out curve; content: crossfade only, no stagger | [TD][EK] |
| Page / step switch (in app) | 250ms | 250ms | 8px slide + 3px blur + fade, direction by flow | [TD]; full-page route 400-600 [LF]; none for in-app routes used all day [EK] |
| Accordion | 250ms | 250ms | grid-template-rows 0fr to 1fr (or measured height) + chevron 250ms | [TD][EK] |
| List add | 250ms ease-out, +50ms delay | - | existing items shift 200ms ease-in-out; new item fade + 8-20px slide; optional 3-5% overshoot | [LF]; skip overshoot for utility lists [KZ] |
| List remove | 150-200ms | - | fade + collapse; siblings close the gap while it fades (popLayout) | [LF][EK] |
| Toggle / switch | 200ms (350ms with overshoot ease 0.34,1.35,0.64,1) | same | thumb travels ~14.66px with 1px overshoot; track color simultaneous | [TD] / [LF] |
| Checkbox | box 150ms, tick draw 350ms | uncheck 150ms | draw after box; second starts just before first ends | [TD][EK] |
| Icon swap | 250ms | - | crossfade, start scale 0.25, 2px blur, in-out | [TD] |
| Text swap in place | 150ms | - | 4px move + 2px blur; text-only value change: 200ms fade + 2px blur, no movement | [TD] |
| Number change | frequent: 455ms, 0.14em drift, 0.042em blur; noticed: 600ms pop-in | - | [TD number-subtle / number-pop-in] | frequent live numbers should not draw attention |
| Success check | 500ms | - | scale/draw, optional 8px blur-in; confetti only for rare events | [TD][LF] |
| Error | shake 300ms, +/-6-15px, no overshoot | auto-revert after 3s hold, 280ms | inline text slide + border to red 150ms | [LF][TD] |
| Skeleton to content | pulse 1000ms x1, reveal 400ms in-out, 2px blur | - | sweep 1500-2000ms linear if shimmering | [TD][LF] |
| Hold-to-confirm | fill 2000ms linear | 200ms ease-out | clip-path inset + button scale 0.97 | [EK] |
| Like / favorite tap | 350ms pop with (0.34,1.96,0.64,1), fill 150ms | - | particles 600ms, 20px | rare delight only [TD] |
| Command palette / keyboard menu | 0 | 0 | none | [EK][RF] |
| Scroll reveal (marketing only) | 600ms in-out, clip-path | fire once | - | [EK] |
| Tab/page switch under reduced motion | 150ms | 150ms | opacity only | section 7 |

## 10. Sources

| Source | URL | License | Verified | Quote policy |
|---|---|---|---|---|
| LottieFiles/motion-design-skill (4,276 stars, pushed 2026-11-23) | https://github.com/LottieFiles/motion-design-skill | MIT | 2026-12-08, cloned, read SKILL + reference + patterns + choreography | Short quotes with attribution OK |
| Jakubantalik/transitions.dev (6,765 stars, pushed 2026-12-03) | https://github.com/Jakubantalik/transitions.dev | Custom "Transitions.dev License": `agent/` tooling is MIT; `transitions/` and `skills/` may be used freely in products but may not be redistributed as a transitions library/motion pack | 2026-12-08, read agent/skill/SKILL.md, agent/lib/catalog.mjs, agent/lib/recipe-specs.json (the values) | Numbers only, attributed. Do not copy the transition CSS/JS, descriptions or skill text, and do not repackage them (our repo is a skill pack: redistribution restriction applies to the library itself). The recipe-specs.json data is under agent/ (MIT) but is generated from the restricted skills, so treat as numeric facts with attribution only. |
| emilkowalski/skills (63,638 stars, pushed 2026-12-02) | https://github.com/emilkowalski/skills | MIT (c) 2026 Emil Kowalski | 2026-12-08, cloned; read emil-design-eng, gestures, choreograph, remove-animations, animate/RECIPES, review-animations/STANDARDS, apple-design (grepped), cheat sheets | Short quotes with attribution OK |
| Emil Kowalski, "You Don't Need Animations" | https://emilkowal.ski/ui/you-dont-need-animations | No license stated (all rights reserved by default) | 2026-12-08 scraped | Paraphrase only |
| Emil Kowalski, "7 Practical Animation Tips" | https://emilkowal.ski/ui/7-practical-animation-tips | No license stated | 2026-12-08 scraped | Paraphrase only |
| animations.dev course | https://animations.dev | Paid course | Not accessed (paywalled; content is mirrored in the MIT skills above) | Do not use |
| Rauno Freiberg, "Invisible Details of Interaction Design" | https://rauno.me/craft/interaction-design | No license stated | 2026-12-08 scraped, July 2023 essay, contains zero numeric timing values, principles only | Paraphrase only |
| Apple HIG Motion | https://developer.apple.com/design/human-interface-guidelines/motion | Proprietary (c) Apple | 2026-12-08 via developer.apple.com JSON endpoint (the rendered page timed out twice); no numeric values in it | Paraphrase only |
| Apple SwiftUI Animation.smooth/snappy/bouncy docs | https://developer.apple.com/documentation/swiftui/animation/smooth | Proprietary | 2026-12-08: only qualitative descriptions (no bounce numbers); spring ratio/response numbers come from the MIT apple-design skill instead | Paraphrase only |
| Material 3 motion tokens (androidx material3 MotionTokens.kt, StandardMotionTokens.kt, ExpressiveMotionTokens.kt, MotionScheme.kt) | https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens | Apache-2.0 | 2026-12-08 fetched raw source | Values may be reproduced with attribution + Apache notice; m3.material.io page text not used |
| IBM Carbon motion tokens (packages/motion/tokens/motion.tokens.json) | https://github.com/carbon-design-system/carbon | Apache-2.0 | 2026-12-08 fetched raw | Values OK with attribution |
| Microsoft Fluent UI tokens (packages/tokens/src/global/durations.ts, curves.ts) | https://github.com/microsoft/fluentui | MIT (LICENSE file; GitHub API reports NOASSERTION) | 2026-12-08 fetched raw; note that this is Fluent 2's web token set | Values OK with attribution |
| Josh W. Comeau, "A Friendly Introduction to Spring Physics" (updated 2025-11-03) | https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ | No license stated | 2026-12-08 scraped | Paraphrase only; mass/tension/friction mental model, no recommended values |
| kylezantos/design-motion-principles (1,719 stars, pushed 2026-05-30, so outside the 60-day window; used for anti-patterns and a11y checklist only) | https://github.com/kylezantos/design-motion-principles | MIT | 2026-12-08 cloned, read anti-checklist, accessibility | Short quotes OK |
| iart-ai/motion-design-skills (310 stars, MIT, pushed 2026-11-11) | https://github.com/iart-ai/motion-design-skills | MIT | cloned, not distilled: it targets After Effects/video, not product UI | - |
| attentiondotnet/emilkowalski_skills (171 stars, MIT) | https://github.com/attentiondotnet/emilkowalski_skills | MIT | cloned, superseded by the official emilkowalski/skills | Not used |

Found by the 2026 search but not distilled (time budget, or not UI-motion focused): AThevon/genjutsu (969 stars, pushed 2026-12-07, license NOASSERTION, so licence unverified), iart-ai/web-animation-skills (133 stars, MIT, pushed 2026-12-08), frankxai/awesome-motion-design-agent-skills (342 stars, CC0, a link list), Vincentwei1021/video-shotcraft (video). Candidates for a later pass.
