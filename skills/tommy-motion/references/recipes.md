# Motion recipe cards for video (71 cards, checked 2026-12-08)

Index (card number and name):

- A. Text and kinetic typography: 1 Word-by-word blur in / 2 Letter-by-letter name / 3 Number first, then the unit / 4 Hard-cut word swap / 5 Slam-word march / 6 Slot-machine word / 7 Karaoke word highlight / 8 Caption grouping / 9 Marker highlight sweep / 10 Hand-drawn circle or underline / 11 Strikethrough and replace / 12 Typing, cursor, backspace, retype / 13 Masked line rise / 14 Counter that lands on the beat / 15 Letter-spacing collapse / 16 Big word shrinks to body text
- B. Camera and shots: 17 Very slow push-in / 18 Very slow pull-out / 19 Still-image Ken Burns with perspective tilt / 20 Emphasis punch-in / 21 Parallax layers / 22 Rack focus / 23 Crash zoom / 24 World-canvas long take / 25 Slow orbit background
- C. Transitions: 26 Push-through / 27 Whip pan / 28 Same-stage blur swap / 29 Dip cut / 30 Click iris / 31 Colour flood / 32 Object becomes world / 33 Container morph hand-off / 34 Black slam (hard out) / 35 Light-leak overlay (keeps total length)
- D. UI and data: 36 Card expands into workspace / 37 Selection pill stretch / 38 Bars to line / 39 KPI pull-out and zoom / 40 Search: pill, typing, results rise / 41 Growing diagram / 42 Cursor click triggers the next event / 43 Number plate slam with mini line / 44 Chapter title and lower third
- E. Rhythm, entrances, orchestration: 45 Spring pop-in / 46 Landing squash and stretch / 47 List stagger / 48 30-50% overlap orchestration / 49 Pause before the payoff / 50 Build, breathe, resolve / 51 Beat-frame calculator / 52 Demote and keep / 53 Safe-area guard (vertical) / 54 Seamless loop ending
- F. Editing moves: 55 Beat-cut montage / 56 J cut and L cut / 57 Match cut / 58 Jump cut with alternating zoom / 59 Pause removal / 60 Whip transition (edit version) / 61 Zoom transition / 62 Mask wipe / 63 Flash white and light leak / 64 Glitch transition / 65 Shape transition / 66 Seamless object hand-off / 67 Speed ramp (bell curve) / 68 Constant 2x and 0.2x / 69 B-roll insert over talking head / 70 Keyword scale-up caption / 71 Sound-effect sync table

Distilled 2026-12-08. Each card has: Name / Use when / Length (frames at 30 fps; at 60 fps double them) / Easing or spring / Order / Code / Source.

All code and text are rewritten in my own words. The Source field only says whose concept the card comes from. Licenses of the sources: HyperFrames is Apache-2.0. motion2code, motion-graphics-skills, motion-library-skill and dotlottie-web are MIT. awesome-motion-design is CC0. video-talkcraft is PolyForm Noncommercial, OpenMontage is AGPL-3.0, and remotion-dev/skills has no license file. For these last three, only concepts are paraphrased; no text or code is copied. "Derived" means I calculated the value; the source did not give it. "Unverified" means I could not check it. "Rule of thumb" means general editing practice with no source number; calibrate it by testing.

## Shared preamble (small helpers used by many cards)

```ts
// Remotion. Think in seconds; convert to frames only inside interpolate ranges.
import {interpolate, spring, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Rough stand-ins for three GSAP ease families (cubic-bezier approximations, not exact GSAP curves)
const OUT   = Easing.bezier(0.16, 1, 0.3, 1);   // entrances: long-tail ease out (~ expo.out)
const INOUT = Easing.bezier(0.45, 0, 0.55, 1);  // camera / whole-screen change (~ power2.inOut)
const IN3   = Easing.bezier(0.32, 0, 0.67, 0);  // exits / pass-through (~ power3.in)
const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return {t: f / fps, f, fps}; };
// Damping ratio -> Remotion damping (stiffness=100, mass=1). Derived: damping = zeta * 2 * sqrt(stiffness * mass)
const zeta = (z: number, stiffness = 100, mass = 1) => z * 2 * Math.sqrt(stiffness * mass);
// 0.7 -> 14, 0.85 -> 17, 1 -> 20. Remotion's default damping=10 is zeta=0.5 (bouncy)
```

GSAP cards assume `tl` is a paused master timeline and the renderer calls `tl.seek(t)` on every frame.

---

## A. Text and kinetic typography (16)

### 1. Word-by-word blur in
- Use when: launch-video title, one-line claim.
- Length: 4 frames per word, 2 frames between words; whole line is about 2 x word count + 4 frames.
- Easing: `power2.out` per word (or OUT), no position move.
- Order: word 1, word 2, and so on in reading order; after it settles the line stays still.
- Code:
```ts
const w = (i:number)=>{const s=(0.4+i*0.067); return interpolate(t,[s,s+0.13],[0,1],{...C,easing:OUT});};
<span style={{opacity:w(i), filter:`blur(${(1-w(i))*6}px)`}}>{word}</span>
```
- Source: HyperFrames motion.md (the numbers for titles).

### 2. Letter-by-letter name
- Use when: brand name, person name, film title.
- Length: 3 frames between letters; opacity 0.3 to 1 with a light blur.
- Easing: OUT.
- Order: left to right; hold the settled name for at least 1 second.
- Code: `opacity = 0.3 + 0.7*p; blur = (1-p)*3px; p = interpolate(t,[s+i*0.1, s+i*0.1+0.2],[0,1],C)`
- Source: HyperFrames motion.md.

### 3. Number first, then the unit
- Use when: an opener that promises a count, such as "three ways" or "five mistakes".
- Length: number 9 frames (scale 1.6 to 1, no position move); color change on settle 4 frames; unit 7 frames, pushed out by a clip reveal; second line fades up 3 frames later. About 100 frames including holds.
- Easing: `power3.out`.
- Order: the number arrives alone; it changes to the accent color only on the settle frame; the unit is revealed from the number's right edge; then the second line.
- Code:
```ts
const n = interpolate(t,[0.4,0.7],[0,1],{...C,easing:OUT});       // the number
const scale = 1.6 - 0.6*n; const color = n>=1 ? ACCENT : INK;    // color changes only once settled
const unit = interpolate(t,[0.74,0.96],[100,0],{...C,easing:OUT});
<span style={{clipPath:`inset(0 ${unit}% 0 0)`}}>ways</span>
```
- Source: video-talkcraft's number-accent title card (concept paraphrased); HyperFrames' rule that an accent-colored word must mean something.

### 4. Hard-cut word swap
- Use when: a hook question like "Do you always ____?" where only the last word changes.
- Length: 8-12 frames per word; hold the last word for at least 15 frames.
- Easing: none (instant swap, no scroll, no blur).
- Order: fixed sentence stays still; the variable slot cuts on the beat; the last word may change its punctuation (`?` to `?!`).
- Code: `const tokens=['A','B','C']; const i=Math.min(tokens.length-1, Math.floor((t-start)/0.3)); return <>{head}{tokens[Math.max(0,i)]}</>`
- Source: OpenMontage kinetic-type-beats (paraphrased).

### 5. Slam-word march
- Use when: selling-point montage, a string of verbs at the end of a brand film.
- Length: 6 frames (0.2 s) per word; last word 15 frames and held; one centered anchor for the whole run.
- Easing: hard cut; each beat may use a different entrance (spring pop, blur fly-in, tracking collapse).
- Order: words lock to beats (compute frames with card 51); the background may flip light/dark and invert on beats.
- Code: `const k = beats.findIndex((b,i)=>f>=b && f<(beats[i+1]??1e9)); return <Word text={words[k]} age={f-beats[k]}/>`
- Source: OpenMontage kinetic-beat-slam / kinetic-type-beats (paraphrased).

### 6. Slot-machine word
- Use when: one word in a sentence rolls through several options and stops on the answer.
- Length: about 3 frames per slot, 6-10 slots of rolling, final stop about 30 frames.
- Easing: `power2.out`, slowing to a stop.
- Order: sentence still; the variable window scrolls vertically; it slows; it lands on the answer and switches to the accent color.
- Code: `gsap.to(strip,{y:-h*(options.length-1),duration:0.9,ease:'power2.out'})` (outer `overflow:hidden` shows one slot)
- Source: HyperFrames motion.md (slot-machine roll, about 0.1 s per step).

### 7. Karaoke word highlight
- Use when: spoken captions, lyrics.
- Length: follows word timestamps; each word lights up over 3-4 frames.
- Easing: OUT; the highlight layer changes color or background only, never layout.
- Order: the whole caption group appears; the current word lights up; read words stay lit or fade back (pick one for the whole video).
- Code: `const on = t>=w.start; style={{color:on?ACCENT:INK, transform:`scale(${t>=w.start&&t<w.end?1.06:1})`}}`
- Source: HyperFrames captions; OpenMontage (word-level emphasis, paraphrased).

### 8. Caption grouping
- Use when: vertical talking-head video, explainers.
- Length: 2-6 words per group (high energy 2-3, dialogue 3-5, calm 4-6). Start no more than 3 frames before the first word; end no more than 3 frames after the last word; exit 4 frames plus a hard close.
- Easing: exit `power2.in`.
- Order: show one group at a time; break at sentence end, at a pause of 150 ms or more, or at the word cap; no text at second 0, start at frame 3-9.
- Code:
```js
tl.to(group,{opacity:0,duration:0.12,ease:'power2.in'},end-0.12);
tl.set(group,{opacity:0,visibility:'hidden'},end);   // hard close so nothing lingers
```
- Source: HyperFrames captions.md (Apache-2.0).

### 9. Marker highlight sweep
- Use when: key words.
- Length: 18-24 frames.
- Easing: OUT.
- Order: the sentence is already on screen; 0.3 s later the highlight sweeps left to right; then holds.
- Code: `<Highlight color="rgba(255,236,79,.6)" progress={interpolate(t,[0.5,0.8],[0,1],C)}>key</Highlight>` (`@remotion/rough-notation`)
- Source: remotion-dev/skills text-highlights skill file (concept paraphrased); HyperFrames' way to highlight across line breaks (`background-size` strip plus `box-decoration-break: clone`).

### 10. Hand-drawn circle or underline (stroke draw)
- Use when: circling one spot in a screenshot or chart.
- Length: 12-18 frames.
- Easing: `power2.inOut`.
- Order: the target is already visible; the stroke draws; the label comes in after.
- Code: `<path pathLength="1" strokeDasharray="1" strokeDashoffset={1-p} strokeLinecap="round"/>`. To hide the round-cap dot at zero progress, make the gap longer than the path (`stroke-dasharray="100 120"` with `stroke-dashoffset="110"`).
- Source: HyperFrames film.md (stray-dot fix); Vox-style marker circle (motion-graphics-skills vox-explainer).

### 11. Strikethrough and replace
- Use when: overturning an old claim. Do not write the copy as a slogan pattern.
- Length: strike 6 frames, hold 6 frames, new word 9 frames.
- Easing: line `power2.inOut`, new word OUT.
- Order: old word, strike line crosses, old word dims, new word lands on top.
- Code: `const strike = interpolate(t,[a,a+0.2],[0,100],C); <s style={{background:`linear-gradient(${INK},${INK}) 0 50%/${strike}% 3px no-repeat`}}>old</s>`
- Source: HyperFrames explainer, a "myth overturned" pattern; talkcraft has a card with the same name (concept paraphrased).

### 12. Typing, cursor, backspace, retype
- Use when: terminals, search boxes, prompt input.
- Length: 2 frames per character; backspace 1 frame per character; cursor blinks once every 15 frames.
- Easing: discrete.
- Order: cursor appears first; type; pause; backspace n characters; retype. Use a typo only if it is part of the story.
- Code: `const n = Math.floor(clamp((t-start)*14,0,text.length)); text.slice(0,n) + (Math.floor(t*2)%2? '' : '▍')`
- Source: HyperFrames sound (key sounds only for per-letter reveals); OpenMontage discrete-text-sequence (paraphrased).

### 13. Masked line rise
- Use when: big titles, event names.
- Length: 12-15 frames per line, 3 frames between lines.
- Easing: OUT.
- Order: each line sits in an overflow-hidden window and rises from below; main title first, then subtitle.
- Code: `<div style={{overflow:'hidden'}}><div style={{translate:`0 ${(1-p)*100}%`}}>{line}</div></div>`
- Source: motion-graphics-skills motion-effects (masked type); HyperFrames clip-path reveals.

### 14. Counter that lands on the beat
- Use when: data moments.
- Length: 36-48 frames of rolling, then hold at least 45 frames.
- Easing: `power2.out`.
- Order: the number rolls; it stops on a strong beat or with a hard stop; small text next to it appears after.
- Code: `Math.round(interpolate(t,[s,s+1.4],[0,N],{...C,easing:Easing.out(Easing.quad)}))`
- Source: HyperFrames film.md (1.2-1.6 s); motion2code motion-vocabulary.

### 15. Letter-spacing collapse
- Use when: subtitle or tagline entrance.
- Length: 15-24 frames; letter-spacing 0.3em to 0.02em while opacity goes 0 to 1.
- Easing: OUT.
- Order: spacing collapses first, then the background camera moves.
- Code: `letterSpacing: `${interpolate(t,[s,s+0.6],[0.3,0.02],{...C,easing:OUT})}em``
- Source: OpenMontage kinetic-type-beats (tracking-in entrance, paraphrased).

### 16. Big word shrinks to body text
- Use when: an opener that shouts one word, then shrinks it into the body copy.
- Length: 12-18 frames, scale 3 to 1; position does not move.
- Easing: OUT; hold the landing still.
- Order: the big word fills the screen; it shrinks to body size; later elements arrange around it.
- Code: `scale: interpolate(t,[s,s+0.5],[3,1],{...C,easing:OUT})`
- Source: OpenMontage (scale-down entrance, paraphrased); the scale contrast from HyperFrames' rule that hero words take 60-90% of the width.

---

## B. Camera and shots (9)

### 17. Very slow push-in
- Use when: the base camera under every still or near-still shot.
- Length: the whole shot; scale 1.00 to 1.04-1.06 (about 0.5% per second).
- Easing: `sine.inOut` or linear (very slow).
- Order: the camera wraps all shot content; the last keyframe lands after the shot ends; both sides of a transition move in the same direction.
- Code: `const s = 1 + 0.005*t; <AbsoluteFill style={{scale:s}}>{children}</AbsoluteFill>`
- Source: video-talkcraft CameraRig (paraphrased); HyperFrames' single slow 1.0 to 1.08 push in calm sections.

### 18. Very slow pull-out (reveal)
- Use when: wrap-ups, conclusions, wide reveals.
- Length: the whole shot; 1.06 to 1.00.
- Easing: `sine.inOut`.
- Order: open close on a detail; pull out slowly to the full picture; text appears about halfway through the pull.
- Code: `scale: 1.06 - 0.005*t`
- Source: video-talkcraft (paraphrased).

### 19. Still-image Ken Burns with perspective tilt
- Use when: photos, posters, screenshots.
- Length: the whole beat; scale 1 to 1.04; optionally rotationY about -8 degrees.
- Easing: linear or `sine.inOut`.
- Order: add border and shadow to the image; tilt it in; slow push.
- Code: `gsap.set(el,{transformPerspective:1200,rotationY:-8}); gsap.to(el,{scale:1.04,duration:beat,ease:'none'})`
- Source: OpenMontage motion-principles (how to move still images, paraphrased).

### 20. Emphasis punch-in
- Use when: emphasis words in a talking-head video, new screens after a click.
- Length: 4-6 frames in, then hold; scale 1 to 1.12.
- Easing: in `power3.out`.
- Order: land on the word or beat; push the image and the cut-out person in one wrapper together.
- Code: `scale: interpolate(f,[a,a+5],[1,1.12],{...C,easing:OUT})`
- Source: HyperFrames captions / overlays; motion.md punch-ins.

### 21. Parallax layers
- Use when: scenes with depth.
- Length: same as the shot.
- Easing: linear.
- Order: depth factors: background grid 0.5, particles 0.72, main content 1.0, foreground accents 1.12-1.2. Layer offset = camera offset x (depth - 1).
- Code: `x = cam.x * (depth - 1)`
- Source: video-talkcraft G2 (that repo ships it switched off by default; paraphrased).

### 22. Rack focus
- Use when: moving attention between two objects.
- Length: 12-18 frames.
- Easing: `power2.inOut`.
- Order: A sharp and B blurred, then swap; blur 0 to 6 px, with B's opacity rising at the same time.
- Code: `filter: blur(${interpolate(t,[a,a+0.5],[0,6],C)}px)`
- Source: video-talkcraft rack-focus-pair (concept); the blur size is in the range HyperFrames uses.

### 23. Crash zoom
- Use when: revealing a word or a product.
- Length: 6-9 frames, scale 1.0 to 1.35 with blur 0 to 7 px, then cut.
- Easing: `power2.in`.
- Order: the key object is centered; accelerate toward it; cut to the next shot (the next shot starts heavily blurred and settles, see card 26).
- Code: `scale: interpolate(t,[a,a+0.3],[1,1.35],{...C,easing:IN3})`
- Source: video-talkcraft crash-zoom / push-through (concept).

### 24. World-canvas long take
- Use when: process, timeline and map style storytelling.
- Length: the whole segment; camera speed at most 1.5 screen widths per second.
- Easing: `sine.inOut` (camera).
- Order: pin all content at different coordinates on one big canvas; the camera follows the narration; new content forms only when the camera is nearly there, so no half-built content shows on the way.
- Code: `const cam = interpolate(t, stationTimes, stationX, {...C, easing: Easing.inOut(Easing.sin)}); <div style={{translate:`${-cam}px 0`}}>…`
- Source: video-talkcraft long-take-world (concept paraphrased).

### 25. Slow orbit background
- Use when: product stage backgrounds, a 3D feel.
- Length: the whole shot; about 3-5 degrees per second.
- Easing: linear.
- Order: the subject stays still; the background stage orbits slowly.
- Code: `rotateY: 4*t` (degrees)
- Source: HyperFrames motion.md (3-5 degrees per second).

---

## C. Transitions (11)

### 26. Push-through
- Use when: moving from concept to evidence, from wide to detail. The most neutral transition; reusable.
- Length: exit 17 frames (scale 1 to 1.35, blur 0 to 7 px) + overlap 14 frames + entrance settle 18 frames (scale 1.16 to 1.03, blur 7 to 0); about 32 frames in total.
- Easing: exit `power2.in`, entrance `power2.out`.
- Order: A accelerates in; cut about 3 frames early; B settles from a blurred, enlarged state; it rests at 1.03 and the slow push takes over.
- Code:
```ts
const outS = interpolate(t,[a,a+0.55],[1,1.35],{...C,easing:IN3});
const inS  = interpolate(t,[cut,cut+0.6],[1.16,1.03],{...C,easing:OUT});
```
- Source: video-talkcraft push-through transition (numbers paraphrased); HyperFrames, zooming through a button.

### 27. Whip pan
- Use when: parallel relationships ("on this side... on that side...") and fast pacing.
- Length: whip out 13 frames, overlap 9 frames, brake 10 frames, settle 15 frames.
- Easing: out `power3.in`, in `power3.out`; blur about 8 px; slight rotation about 1.4 degrees.
- Order: A whips left (negative x); B must slide in from the right in the same direction; after the brake, only the rotation settles, not the scale.
- Code: `x: interpolate(t,[a,a+0.42],[0,-560],{...C,easing:IN3})` (B side: `+560` to `0`, `OUT`)
- Source: video-talkcraft whip-pan (paraphrased); HyperFrames whip smear of 0.13-0.3 s.

### 28. Same-stage blur swap
- Use when: changing content inside one world while the background stays.
- Length: out 4-6 frames (opacity to 0 plus about 8 px blur), in 4 frames.
- Easing: `power2.in` out, OUT in.
- Order: old content fades out blurred; new content appears blurred and sharpens; the background never cuts.
- Code: `filter: blur(${(1-p)*8}px); opacity: p`
- Source: HyperFrames, blur swap on one stage.

### 29. Dip cut
- Use when: a hard cut needs to look deliberate.
- Length: 3 frames before the cut, dim the picture by about 40%, then cut.
- Easing: linear.
- Order: the outgoing frames darken; cut; the new frame is at normal brightness.
- Code: `filter: brightness(${f>=cut-3&&f<cut ? 0.6 : 1})`
- Source: HyperFrames motion.md.

### 30. Click iris
- Use when: opening a new world from the click point.
- Length: about 5 frames.
- Easing: `power2.out`.
- Order: cursor clicks; a clip-path circle opens from the click point; the new world appears.
- Code: `clipPath: `circle(${r}px at ${x}px ${y}px)``; r goes from 0 to the frame diagonal (about 1100 px at 1080p).
- Source: HyperFrames; motion2code motion-vocabulary (iris, 1100 px, `power2.in` / `power2.out`).

### 31. Colour flood
- Use when: a mood or chapter change while the subject stays.
- Length: about 12 frames.
- Easing: `power2.inOut`.
- Order: the hero object does not move; the whole background changes color; text colors change together (recheck contrast).
- Code: `background: interpolateColors(t,[a,a+0.4],[BG_A,BG_B])`
- Source: HyperFrames motion.md; motion-graphics-skills.

### 32. Object becomes world
- Use when: a card or pill scales up into the next scene.
- Length: about 20 frames (0.65 s); surrounding content blurs about 15 px and fades out within 0.3 s.
- Easing: `power2.inOut`; corner radius shrinks as it grows.
- Order: the card grows past the frame; the surroundings blur out; new content fades in while it grows.
- Code: `scale: interpolate(t,[a,a+0.65],[1,6],{...C,easing:INOUT}); borderRadius: 24*(1-p)`
- Source: HyperFrames motion.md.

### 33. Container morph hand-off
- Use when: icon card to input box, result card to the next app.
- Length: about 6 frames of width change (110 to 880 px, `power3.out`) with horizontal blur 12 to 0; or an 18-frame carry-over scale (1 to 0.6, blur peak 6 px).
- Easing: `power3.out`.
- Order: the container widens first; the content arrives after (the space comes before the content).
- Code: `width: interpolate(t,[a,a+0.2],[110,880],{...C,easing:OUT})`
- Source: HyperFrames; motion-graphics-skills (card to workspace: content fades in only after the shell is past halfway).

### 34. Black slam (hard out)
- Use when: the biggest reversal of the whole film. Use once.
- Length: freeze-frame flash 2-3 frames, last frame at opacity 0, next shot enters at full brightness on frame 0 with its own motion already running.
- Easing: none.
- Order: A freezes and flashes; one black frame; B enters with action.
- Code: `opacity: f===cut-1 ? 0 : 1`
- Source: video-talkcraft black-slam (paraphrased).

### 35. Light-leak overlay (keeps total length)
- Use when: adding texture to a cut point.
- Length: 20-30 frames laid over the cut.
- Easing: linear progress (as in the official example).
- Order: put a Remotion `TransitionSeries.Overlay` between two scenes; it does not shorten the total duration (a Transition does).
- Code: `<TransitionSeries.Overlay durationInFrames={20}><LightLeak/></TransitionSeries.Overlay>`
- Source: remotion-dev/skills transitions skill file (paraphrased). Total length = sum of scene lengths minus sum of transition lengths.

---

## D. UI and data (9)

### 36. Card expands into workspace (shared element)
- Use when: feature launches, "one card becomes the whole editor".
- Length: about 42 frames (1.4 s) for the shell to expand; content fades in only after the shell is past halfway; the title is the same element moving, not a copy.
- Easing: `power2.inOut`.
- Order: a dashed guide runs from the card corner to the window corner; the shell expands; the title flies to the title bar; content fades in. Leave a faint outline at the starting position.
- Code: `const k = interpolate(t,[0,1.4],[0,1],{...C,easing:INOUT}); width = lerp(w0,w1,k); height = lerp(h0,h1,k)`
- Source: motion-graphics-skills motion-effects #03 (MIT).

### 37. Selection pill stretch
- Use when: tabs, plan comparison.
- Length: about 20 frames; head first, tail after, so the pill gets longer and then shorter.
- Easing: head OUT, tail the same curve delayed 3-4 frames.
- Order: the leading edge arrives first; the trailing edge catches up; label color follows the covered ratio; panel rows slide 14-16 px one by one to swap content.
- Code: `left=lerp(l0,l1,pTail); right=lerp(r0,r1,pHead)`
- Source: motion-graphics-skills #04.

### 38. Bars to line
- Use when: weekly reports, growth charts.
- Length: bars thin out 15 frames (staggered), line draws 24 frames, dots pop in one by one, last dot's label rises.
- Easing: bars OUT, line `power2.inOut`.
- Order: values stay the same (same six numbers, bars first then line); the line is drawn, not faded in.
- Code: `path pathLength=1; strokeDashoffset = 1 - p`
- Source: motion-graphics-skills #05.

### 39. KPI pull-out and zoom
- Use when: lifting one number out of a dashboard.
- Length: about 30 frames.
- Easing: `power2.inOut`.
- Order: the whole dashboard dims; one tile rises and fills the screen; the big number, change chip and mini line appear in that order.
- Code: `scale/translate to full screen + background filter: brightness(.5)`
- Source: motion-graphics-skills #06.

### 40. Search: pill expands, typing, results rise
- Use when: help centers, content library demos.
- Length: pill expands 12 frames, typing about 14 frames, three results offset by 5 frames each, each rising 14 px.
- Easing: OUT.
- Order: expand first, then type (they do not compete); each result carries one real number.
- Code: `translateY: (1-p)*14`
- Source: motion-graphics-skills #02.

### 41. Growing diagram
- Use when: explaining architecture or process; do not show the whole diagram at once.
- Length: about 9-15 frames per added part; draw the connector first, then light the node and pop it.
- Easing: line `power2.inOut`, node pop with spring zeta about 0.7-0.85.
- Order: start from the simplest true picture; add one part for each part mentioned; labels attach to parts with leader lines; each number comes from one data module.
- Code: `const lineP = interpolate(t,[s,s+0.4],[0,1],C); const nodeS = spring({frame:f-fs-10,fps,config:{damping:zeta(0.8)}})`
- Source: HyperFrames explainer.md; talkcraft's line-drawing rule (lines light up as far as they have been drawn; paraphrased).

### 42. Cursor click triggers the next event
- Use when: product demos.
- Length: cursor move 12-18 frames (curved path); click press 2 frames; the result appears on the same frame.
- Easing: cursor `power2.inOut`.
- Order: the cursor enters from off-screen, reaches the control, clicks, and the next state happens on that same frame. The cursor takes 4-7% of the frame.
- Code: `const click = t>=tc; buttonScale = click ? 0.96 : 1`
- Source: HyperFrames launch.md; motion-library (UI driven by actor or user actions).

### 43. Number plate slam with mini line
- Use when: scores, metrics.
- Length: plate springs in over 6 frames (zeta 0.7), number rolls 36 frames, line draws 20 frames.
- Easing: plate spring, number `power2.out`.
- Order: plate, number, line, change label.
- Code: `spring({frame:f,fps,config:{damping:zeta(0.7)}})`
- Source: the idea behind motion-graphics-skills animated-chart / milestone-reveal (concept).

### 44. Chapter title and lower third
- Use when: labeling a name or chapter over a talking head.
- Length: in 9-12 frames, hold at least the reading window (0.5 s + 0.3 s per word), out 5-6 frames.
- Easing: in OUT, out `power2.in`.
- Order: the color block arrives first, then the text; the exit runs in reverse order and faster.
- Code: `const hold = 0.5 + 0.3*words; exitStart = enter + hold`
- Source: HyperFrames overlays/motion; talkcraft lower-third card (concept).

---

## E. Rhythm, entrances, orchestration (10)

### 45. Spring pop-in (premium)
- Use when: cards, badges, icons; position and scale may bounce.
- Length: set by the spring, `durationInFrames: 18-24`.
- Easing: zeta 0.7-0.85 (damping 14-17 with stiffness 100, mass 1; derived). Opacity does not bounce.
- Order: scale 0 to 1 while the position moves from an offset back to 0; opacity runs separately, linear over 0.2 s.
- Code:
```ts
const s = spring({frame:f, fps, config:{damping:zeta(0.8)}, durationInFrames:22});
<div style={{scale:s, opacity: interpolate(t,[0,0.2],[0,1],C)}}/>
```
- Source: HyperFrames' way of naming springs by damping ratio; default parameter values (10 / 1 / 100) from the Remotion spring docs.

### 46. Landing squash and stretch
- Use when: cartoons, characters, icons that land.
- Length: squash 2-3 frames (scaleX 1.2 / scaleY 0.8), then spring back with elastic over about 12 frames; keep area roughly constant (scaleY = 1/scaleX, error about 10%).
- Easing: `elastic.out(1, 0.35)`.
- Order: anticipation crouch 6-10 frames (`power2.in`), stretch along the motion (`power3.out`), landing squash, rebound.
- Code: `gsap.to(el,{scaleX:1.2,scaleY:0.8,duration:0.08}).to(el,{scale:1,duration:0.4,ease:'elastic.out(1,0.35)'})`
- Source: motion2code motion-vocabulary (MIT).

### 47. List stagger
- Use when: key points, result lists.
- Length: 12 frames per item, 1-2 frames (40-80 ms) between items; the whole stagger under 15 frames.
- Easing: OUT; the item that moves first is the most important one. Order by importance, not DOM order.
- Order: descending importance; do not wait for the previous item to finish.
- Code: `delay = order[i] * 0.06`
- Source: HyperFrames; OpenMontage (total stagger under 500 ms, paraphrased).

### 48. 30-50% overlap orchestration
- Use when: any entrance with several elements.
- Length: the start of each element is offset by 30-50% of the previous element's duration.
- Easing: use a different ease per element; one ease curve on at most 2 independent tweens.
- Order: fully serial looks mechanical; fully simultaneous looks cheap.
- Code: `start[i] = start[i-1] + dur[i-1]*0.4`
- Source: HyperFrames motion.md.

### 49. Pause before the payoff
- Use when: reversals, numbers, logos.
- Length: pause 9-22 frames (0.3-0.75 s), then the payoff plays at normal speed.
- Easing: none.
- Order: setup, empty beat, payoff; one true silence may precede it.
- Code: `const payoffAt = setupEnd + 0.5`
- Source: HyperFrames motion.md; motion-library principles (anticipation, then payoff).

### 50. Build, breathe, resolve
- Use when: any scene.
- Length: for scene length L: 0-30% build (elements enter staggered); 30-70% visible with a single ambient motion; 70-100% exit (faster than the entrance).
- Easing: entrances `.out`, exits `.in`, position moves `.inOut`.
- Order: build, breathe, resolve.
- Code: `phase = t/L < .3 ? 'build' : t/L < .7 ? 'breathe' : 'resolve'`
- Source: OpenMontage motion-principles (paraphrased).

### 51. Beat-frame calculator
- Use when: cutting to music.
- Length: frames per beat = fps x 60 / BPM.
- Easing: hard hits use an instant set; motion starts 1-6 frames (40-190 ms) before the hit.
- Order: compute every beat from its index and then round; never accumulate.
- Code: `const beat=(i:number,bpm:number,fps:number)=>Math.round(i*fps*60/bpm); // 128 BPM @30: beat(32)=450; accumulating then rounding drifts by 2 frames`
- Source: HyperFrames film.md (Apache-2.0).

### 52. Demote and keep
- Use when: a new hero enters but the old hero is still referenced.
- Length: starts 6 frames before the new subject enters; within 0.5 s the old subject scales to 0.92, moves up, drops to about one third brightness and blurs 3 px.
- Easing: OUT.
- Order: demote the old element; the new element enters; demoted elements still count toward the on-screen budget (at most 3 groups); if it is no longer referenced, really exit it.
- Code: `const d = interpolate(t,[nextAnchor-0.2,nextAnchor+0.3],[0,1],C); style={{scale:1-0.08*d, opacity:1-0.66*d, filter:`blur(${3*d}px)`}}`
- Source: video-talkcraft demotion state machine (paraphrased).

### 53. Safe-area guard (vertical)
- Use when: all 9:16 video.
- Length: not applicable.
- Easing: not applicable.
- Order: content within y 288-1248 and x 120-888; caption bottom edge at least 672 px from the bottom; next to the right-side action bar, narrow the width to 780 px (below 840 px).
- Code: `const SAFE={top:288,bottom:1248,left:120,right:888};`
- Source: HyperFrames vertical.md, captions.md.

### 54. Seamless loop ending
- Use when: GIFs, backgrounds, looping covers.
- Length: for a full loop (for example 8 s): 0-2.2 s move, 2.2-6.6 s hold (something small must keep moving during the hold), 6.6-8 s return to the start.
- Easing: on the return, every element goes back to its start; no jump back.
- Order: `frame(duration) === frame(0)`; check the seam numerically; keep one live element in the hold (progress bar, cursor).
- Code: `window.seek = (t)=>draw(t % DURATION)`
- Source: motion-graphics-skills motion-effects (MIT); motion2code seamless-loop.

---

## F. Editing moves (appended, 17 cards)

Note: frames are at 30 fps. "Rule of thumb" means no source I read gave the number; it is general editing practice and needs testing. Menu names in editing software are unverified. ffmpeg filter names and parameters were checked against an ffmpeg build dated 2026-02-28.

### 55. Beat-cut montage
- Use when: fast songs, strings of selling points.
- Length: 4-24 frames per shot (0.13-0.8 s, HyperFrames).
- Easing: none.
- Order: one shot per strong beat; change layout or footage type at the bar line.
- Command: before `concat`, compute each shot's in point with `round(i*fps*60/BPM)`; cut with `ffmpeg -ss <s> -t <d> -i src -c copy` (frame-accurate cuts need re-encoding).
- Software: CapCut beat markers / Premiere markers plus Automate to Sequence / DaVinci Beat Markers (unverified).
- Source: HyperFrames film.md (beat algorithm, Apache-2.0).

### 56. J cut and L cut
- Use when: talking heads, interviews, narration that leads into the next picture.
- Length: audio leads the picture (J) or trails it (L) by 6-15 frames (rule of thumb).
- Easing: 3-6 frame audio crossfade.
- Order: split the audio and video tracks; drag the audio edge past the picture cut.
- Command: `ffmpeg -i v2.mp4 -i a1.wav -filter_complex "[1:a]adelay=...,..."` (after joining, mix with `amix`; test before relying on it).
- Remotion: put the video and the `<Audio>` each in their own `<Sequence from=...>`, with the audio start a few frames earlier or later than the video.
- Software: Premiere drag the audio edge (Ctrl+Alt) / CapCut detach audio / DaVinci unlink, then drag (unverified).
- Source: HyperFrames SKILL.md contract (J and L cuts need audio as a separate element).

### 57. Match cut (motion direction)
- Use when: click to new screen, hand to hand, circle to circle.
- Length: cut on the frame where the motion is fastest; the new picture is slightly larger (about 1.03-1.06) and settles within 6-10 frames.
- Easing: entrance `power3.out`; exit `power3.in` (mirrored).
- Order: A accelerates, cut, B decelerates in the same direction.
- Code: `const scale = interpolate(f,[cut,cut+8],[1.05,1],{...C,easing:OUT})`
- Source: HyperFrames motion.md (cuts section).

### 58. Jump cut with alternating zoom
- Use when: hiding the jump after removing a verbal slip.
- Length: after each cut point, alternate segments between scale 1.00 and 1.08 (rule of thumb).
- Easing: hard cut (none).
- Order: remove the breath; alternate zoom; punch in again on key words.
- Command: for odd segments `crop=iw/1.08:ih/1.08,scale=1920:1080`.
- Software: CapCut smart spoken-word cut plus zoom; Premiere text-based editing plus Motion scale; DaVinci Smart Reframe / Transform (unverified).
- Source: rule of thumb; the pause-removal idea is from video-talkcraft voice_trim (paraphrased).

### 59. Pause removal (silence compression)
- Use when: pre-cutting talking-head footage, before building timestamps.
- Length: compress silences of 0.7 s or more down to 0.35 s; keep 0.25 s at the head and 0.5 s at the tail.
- Easing: 3-6 frame crossfade at cuts; cut at an energy valley and snap to the frame grid.
- Command: `ffmpeg -i in.wav -af silencedetect=noise=-35dB:d=0.7 -f null -` (get the start and end times, then cut); real speech sits at about -16 to -26 dB (HyperFrames).
- Note: only remove inserted material that is not in the script (filler words, stutters); never cut words that are in the script.
- Source: video-talkcraft (concept paraphrased); HyperFrames captions (silencedetect values).

### 60. Whip transition (edit version)
- Use when: switching between parallel sections, vertical clips.
- Length: whip out 13 frames, overlap 9 frames, brake 10 frames.
- Easing: out `power3.in`, in `power3.out`.
- Command: `xfade=transition=slideleft:duration=0.3:offset=<A length-0.3>`, then over the transition window add `boxblur=luma_radius=8:enable='between(t,a,b)'` (`enable` is a generic timeline expression; test it).
- Software: CapCut whip / blur transitions; Premiere Push / Slide plus directional blur; DaVinci Push plus Directional Blur (unverified).
- Source: video-talkcraft (numbers paraphrased); HyperFrames (0.13-0.3 s).

### 61. Zoom transition
- Use when: concept to detail, a push-in that acts as the transition.
- Length: exit 17 frames of accelerating push, entrance 18 frames of settling.
- Easing: `power2.in` / `power2.out`.
- Command: `xfade=transition=zoomin:duration=0.6:offset=...`; to control the curve yourself, run `zoompan` on the end of A up to 1.35, and have the start of B settle from 1.16.
- Software: CapCut zoom transition; Premiere Cross Zoom; DaVinci Cross Zoom (unverified).
- Source: video-talkcraft push-through (paraphrased).

### 62. Mask wipe (object wipes to the next shot)
- Use when: using a door, a brush stroke or an arrow to wipe in the next shot.
- Length: 12-18 frames.
- Easing: `power2.inOut`.
- Command: `xfade=transition=wipeleft|diagtl|circleopen|horzopen`; for a custom mask: `[a][b][mask]maskedmerge` (mask is a grayscale animated sequence).
- Remotion: `clipPath: inset()/circle()` driven by progress.
- Software: CapCut wipe; Premiere Wipe / track matte key; DaVinci Wipe / Magic Mask (unverified).
- Source: HyperFrames (iris / clip-path); the xfade name list was checked against the ffmpeg build above.

### 63. Flash white and light leak
- Use when: hit points, lifting the mood.
- Length: white flash 2-3 frames, whole transition 4-8 frames (rule of thumb); light-leak overlay 20-30 frames.
- Easing: linear rise and fall, asymmetric (rise over 10 frames before the cut, fall over 10 frames after; the overexposed page-turn idea from talkcraft).
- Command: `xfade=transition=fadewhite:duration=0.2`; for light-leak footage use `blend=all_mode=screen`.
- Remotion: `TransitionSeries.Overlay` (overlay, does not shorten total length).
- Note: flashes that are too fast or too bright can trigger photosensitivity; keep them conservative (rule of thumb).
- Source: remotion-dev/skills (paraphrased); video-talkcraft (paraphrased).

### 64. Glitch transition
- Use when: a tech feel; once per film.
- Length: 6-12 frames.
- Easing: discrete, different on every frame (random values must be seeded).
- Command: `rgbashift=rh=8:bh=-8`, `xfade=transition=pixelize`, or `hblur`.
- Remotion: pseudo-random offsets seeded by `frame`; do not use `Math.random`.
- Software: CapCut glitch effect; Premiere RGB Split / glitch presets; DaVinci RGB Split / Fusion (unverified).
- Source: HyperFrames contract (determinism); the xfade name list was checked against the ffmpeg build above.

### 65. Shape transition (brand shape)
- Use when: wiping with a logo, a circle or a diagonal cut.
- Length: 12-20 frames.
- Easing: `power2.out` to open, `power2.in` to close (the iris values from motion2code).
- Command: `xfade=transition=circleopen:duration=0.5`.
- Remotion: `clipPath: circle(${r}px at ${x}px ${y}px)`, r from 0 to the diagonal (about 1100 px at 1080p).
- Source: motion2code motion-vocabulary (MIT).

### 66. Seamless object hand-off
- Use when: making it feel like one continuous shot.
- Length: about 20-30 frames.
- Easing: `power2.inOut`.
- Order: at the end of A an object scales up to fill the frame; that object's color or texture is the start picture of B; B pulls back out.
- Command: run `zoompan` on the end of A toward the object, have the start of B pull back from a large scale, then join with `xfade=fadefast`.
- Source: HyperFrames, zoom through a button / object becomes world.

### 67. Speed ramp (bell curve)
- Use when: emphasizing the peak of an action, such as a jump or a wave.
- Length: slow down 6-9 frames (1x to 0.2x), slow section 6-15 frames, speed up 6 frames (to 1-2x) (rule of thumb).
- Easing: `power2.in` to slow down, `power2.out` to speed up.
- Command: process in three parts and join them: `setpts=PTS/1` | `setpts=PTS*5,minterpolate=fps=30` | `setpts=PTS/2`; for audio use `atempo`.
- Sound: put a riser at the start of the slow-down and a hit at the midpoint of the slow section.
- Software: CapCut curve speed; Premiere Time Remapping; DaVinci Retime Curve (unverified).
- Source: HyperFrames (rate range 0.1-10); the curve shape is a rule of thumb.

### 68. Constant 2x and 0.2x
- Use when: compressing a process (2x) or stretching a key moment (0.2x).
- Length: any; for 2x keep the pitch with `atempo`.
- Command: 2x: `ffmpeg -i in.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]"`; 0.2x: `setpts=PTS*5` (picture).
- Source: HyperFrames (`data-playback-rate` 0.1-10).

### 69. B-roll insert over talking head
- Use when: the speaker mentions a specific object or data point.
- Length: cover from 3-6 frames before the word to 3-6 frames after; each insert 2-4 s (rule of thumb); the voice stays on.
- Easing: hard cut in, hard cut out; or a punch-in 1.0 to 1.04.
- Order: the sentence reaches the noun; cut to B-roll; return to the person at the end of the sentence; do not use the same B-roll in two adjacent shots.
- Software: CapCut picture-in-picture / overlay; Premiere stacked on V2; DaVinci Overwrite (unverified).
- Source: video-talkcraft (B-roll rules, paraphrased); HyperFrames overlays.

### 70. Keyword scale-up caption
- Use when: emphasis in spoken captions.
- Length: scale 1 to 1.15 over 6 frames (spring, zeta about 0.8), then back to 1 or hold.
- Easing: position and scale may bounce; opacity does not.
- Code: `spring({frame:f-wordFrame,fps,config:{damping:zeta(0.8)}})`; divide the container's maxWidth by the scale factor (HyperFrames).
- Source: HyperFrames captions.md.

### 71. Sound-effect sync table (whoosh / hit / riser)
- Use when: every edit that has sound effects.
- Length: whoosh length is about the motion length; hit is instant; riser runs until the hit ends.
- Easing: no easing on the hit; others linear or exponential.
- Order: riser starts, picture motion starts (1-6 frames before the hit), the hit lands on its frame, hit peak 1 frame after the picture, short silence.
- Command: `adelay=<ms>|<ms>` to position effects, `amix` to mix; measure the peak position first.
- Source: HyperFrames sound.md (Apache-2.0); motion-library preflight (sample changes, MIT).

---

## Usage tips
1. Do not repeat the same card in one video: use 3-5 kinds of transitions and at least 3 kinds of title entrances (HyperFrames).
2. Do not use OUT for everything: OUT for entrances, INOUT for the camera, IN3 for exits.
3. Frame counts on the cards are 30 fps values. To change frame rate, work in seconds and multiply by fps; do not copy frame counts across.
4. The zeta-to-damping table for springs is derived by me. Before shipping, check the settling frame count with `measureSpring()`.

## Sources

| Source | URL | Stars (2026-12-08) | License | Checked | How it is used here |
|---|---|---|---|---|---|
| HyperFrames | https://github.com/heygen-com/hyperframes | 97258 | Apache-2.0 | 2026-12-08 | Numbers and rules restated; short quotes allowed |
| remotion-dev/skills | https://github.com/remotion-dev/skills | 8985 | No LICENSE file | 2026-12-08 | Concepts paraphrased only (TransitionSeries, overlay, rough-notation) |
| Remotion spring docs | https://www.remotion.dev/docs/spring | n/a | Unverified | 2026-12-08 | Only the default parameter values (a fact) |
| video-talkcraft | https://github.com/Vincentwei1021/video-talkcraft | 2725 | PolyForm Noncommercial 1.0.0 | 2026-12-08 | Concepts paraphrased only; no text or code copied; do not use its templates commercially |
| motion2code | https://github.com/lovisdotio/motion2code | 376 | MIT | 2026-12-08 | Short quotes allowed |
| motion-graphics-skills | https://github.com/charlie947/motion-graphics-skills | 942 | MIT | 2026-12-08 | Short quotes allowed |
| OpenMontage | https://github.com/OpenMontageInc/OpenMontage | 86262 | AGPL-3.0 | 2026-12-08 | Concepts paraphrased only; nothing copied |
| motion-library-skill | https://github.com/ronkenx9/motion-library-skill | 68 | MIT | 2026-12-08 | Short quotes allowed |
| awesome-motion-design-agent-skills | https://github.com/frankxai/awesome-motion-design-agent-skills | 342 | CC0-1.0 | 2026-12-08 | Reference for the tool-selection matrix |
| dotlottie-web / rive-react / motion-canvas | https://github.com/LottieFiles/dotlottie-web ; https://github.com/rive-app/rive-react ; https://github.com/motion-canvas/motion-canvas | 977 / 1200 / 20825 | MIT / MIT / MIT | 2026-12-08 | Tool selection |
