# Motion graphics for video: tools, rhythm, type, camera, QA (checked 2026-12-08)

Distilled on 2026-12-08. The sources read are listed in the Sources table at the end. Method: everything is restated in our own words. Only Apache-2.0, MIT and CC0 sources are quoted, and only briefly (one or two sentences, with the source named). Numbers marked "derived" were computed with a standard formula and are not in the source. Numbers marked "unverified" were not checked. Frame counts assume 30 fps. For 60 fps, double them (see section 2.0 for the fps-independent way to write timing).

---

## 1. Tool choice (by scenario, not by taste)

| Scenario | First choice | Why (with source) | When not to pick it |
|---|---|---|---|
| An agent produces a finished 15-90 s video in one pass (launch clip, explainer, captions, charts) | HyperFrames (HTML + GSAP, renders by seeking a paused timeline frame by frame) | The official skill ships a render contract, a static `check`, `snapshot --review` (three review images) and `keyframes` (extracts motion paths). A frame depends only on timeline time, so renders are reproducible (HyperFrames SKILL.md) | The team already has many React components and needs to merge with an existing Remotion project |
| Reusable React components, parameterized batch output, a Player embedded in a product | Remotion (`useCurrentFrame` + `interpolate` + `spring` + `TransitionSeries`) | The official skills repo splits timing, transitions, motion blur, captions, maps and an editable Studio structure into separate skill files. `TransitionSeries` handles transitions, and overlap shortens the total length (a transition is not an overlay) | Commercial teams must read the Remotion license terms first (not an OSI license, see Sources; the official `remotion-license` skill points to remotion.dev/docs/license). Pricing tiers were not checked |
| Explainers with exact narration timing and vector diagrams | Motion Canvas (animation written as TypeScript generators plus a live preview editor, aimed at informational vector animation synced to narration) | Generator-style timing fits "one narration line, one step" well | The last push to the repo was 2026-07-02, about five months before this check. Treat maintenance as slowing and do not bet a new project on it (derived from pushed_at) |
| Small loops inside a UI: icons, loading states, light interactions | Lottie / dotLottie (a `.lottie` file bundles several animations, themes, state machines and audio; Rust + WASM core; Software, WebGL2 and WebGPU backends, WebGPU marked experimental) | The dotLottie v2 README lists theming, state machines and audio | Complex interaction branches or data-driven playback |
| Mascots, onboarding and stateful brand objects that react to user input | Rive (state machines + data binding: values exposed in the editor, such as text, numbers and booleans, can be read and written at runtime; Rive calls this the View Model) | Rive docs: Data Binding lets the app read and write values in a Rive file at runtime | Output that is only rendered to video: use one of the video frameworks above |
| Hand polish, the last 10% of a brand film | After Effects | This pack does not distill After Effects (no open-source skill to verify). The motion-library skill compares AE, Blender and code approaches, but its files are recipe descriptions, not executable rules | Batch work, or when an agent must edit the result automatically |
| Turning an existing video back into code | motion2code (video to inline SVG plus one GSAP timeline, checked by frame-by-frame comparison) | See section 6.2 | Live-action footage and 3D (its own docs say it does not apply) |
| Talking-head or digital-human footage with graphics on top | The video-talkcraft method (word-level timestamps, then storyboard, then Remotion) | The method is worth learning (section 4). **Its license is PolyForm Noncommercial, so commercial use needs the author's permission. Read it for concepts only. Do not copy its code or card text** | Commercial projects: do not use its templates directly |

Decision rule (derived): need something editable that people revise later, pick HyperFrames or Remotion. Need something embedded in a product that follows user clicks, pick Rive or dotLottie. Need one pass to a finished video, pick HyperFrames. Need narration-driven diagrams, pick Remotion or Motion Canvas.

Several HyperFrames contract rules belong in any brief for code-made video (Apache-2.0, so quotable). A frame must be a pure function of time: "No `Date.now()`, unseeded `Math.random()`, network fetches, timers or `repeat: -1`". Animate transform, not left/top. Color grading, grain and blur go through dedicated commands, not CSS filters. Audio needs an id or it is left out of the mix. motion2code states the same idea this way: `window.anim.seek(t)` must be a pure function of t, and the first and last frames must be equal so the clip loops.

---

## 2. Rhythm

### 2.0 Fix the time unit first
Write every animation in seconds, then multiply by fps to get frames. That keeps the state at any given second the same at 30 and 60 fps. The rule for code-based video tools: read `fps`, compute `time = frame / fps`, and never hard-code 30 or 60. Example: `interpolate(time, [0.2, 0.7], [0, 1], clamp)`.

### 2.1 Quick reference (30 fps; double for 60 fps)

| Item | Seconds | Frames @30 | Source / nature |
|---|---|---|---|
| Fast move | 0.3-0.6 | 9-18 | HyperFrames motion.md (measured frame by frame on official launch films) |
| Word or card arriving (entrance) | 0.4-0.6 | 12-18 | Same; "slow in, fast out" |
| Exit | 50-60% of the entrance | about 6-10 | HyperFrames: "Exits are 40-50% shorter than entrances" |
| Next element starts when the previous one is 30-50% done | n/a | n/a | HyperFrames overlap rule. OpenMontage's version: order of entry is hierarchy, the first mover is the most important, total stagger stays under 0.5 s (paraphrase) |
| Letter gap | about 1 frame | 1 | HyperFrames |
| Word gap | 0.06-0.12 | 2-4 | HyperFrames; motion2code's "stagger 0.06-0.12" agrees |
| List item gap | 0.04-0.08 | 1-2 | HyperFrames |
| Per-word blur-in: blur 6px to 0, opacity 0 to 1 | 0.13, word gap 0.067 | 4 / 2 | HyperFrames titles entry |
| Transition (overlap) | 0.3-0.5 | 9-15 | talkcraft's six transition types overlap 12-16 frames (concept paraphrase); Remotion examples use 15-20 frames |
| One push-through transition, total length | about 1.05 | about 32 | talkcraft push-through card (concept paraphrase; the value is its recipe) |
| Number count-up landing | 1.2-1.6 | 36-48 | HyperFrames film.md; lands on a strong beat or a freeze |
| Hit frame | 0 | 0 | The hit frame is an instant set. Easing would wash it out (HyperFrames, On music). The motion itself starts 40-190 ms (1-6 frames) earlier |
| Window for a text card to show its information | at most 2.5 | at most 75 | HyperFrames spec.md: "information is on screen within about 2.5 s, then it holds" |

### 2.2 Information per second and shot length
- One shot does one job: one of hook, definition, data, process, comparison or conclusion (talkcraft layout budget). At any moment, at most 3 subject groups are on screen, and a 4th group may enter only after one group has really exited.
- Average shot length is 1.8-3 s with motion inside the shot. Montage cuts every 0.13-0.8 s. A demo can hold one framing for 7-10 s while the UI does the moving (HyperFrames).
- Measured on 82 brand films, the median is 1.85 cuts per 10 s (interquartile range 0.5-3.92), so real pacing is slower than people assume (motion-library principles, MIT). Vertical short video is faster: 1-2 s shots, a new beat every 2-4 s, and the payoff placed before the viewer can swipe away (HyperFrames vertical).
- No 1-second window may be fully still. talkcraft's acceptance line is "frames sampled at any 1-second window are not all static", with a script that checks it. Its fix is not jitter. It runs a very slow camera push or pull (see section 4).
- One treatment gets stale after about 6 s. Add a longer hold or switch treatment. Do not slow the easing to stretch the length (HyperFrames, On music).
- A common talking-head rule of thumb is a visual change every 3-6 s (rule of thumb, calibrate before relying on it).

### 2.3 Beat sync
- Frames per beat = fps x 60 / BPM. **Compute each beat from its index, then round.** Do not add up rounded beat lengths: at 128 BPM and 30 fps, summing 32 beats drifts by 2 frames (HyperFrames).
  ```js
  const beatFrame = (i, bpm, fps) => Math.round(i * fps * 60 / bpm);
  ```
- Cut on the beat, change layout on the bar line. A word that must be read lasts at least one beat.
- Beat detection is reliable only on clearly rhythmic passages. Slow music is often misread as double speed. Use a confidence value such as `bpmConfidence`, and when confidence is low, cut on section and energy changes (HyperFrames).
- Sound placement: the picture lands one frame before the sound (light arrives before sound, and sound early is worse than sound late). Each hit sits 3-6 dB above the bed. Do not use the same whoosh on every cut: keep 2-3 samples in rotation, with pitch varied by +/-3-8% and level by +/-1.5 dB (HyperFrames sound; the motion-library premium-sound numbers are close).
- Leave at least one real silence before a big reveal. Final mix about -14 LUFS, at most -1 dBTP (motion-library preflight). Some brand films have very quiet mixes (examples at -22 to -29 LUFS), so -14 is a starting point, not a law. A common rule of thumb is to put background music 12-24 dB under the voice (rule of thumb, calibrate before relying on it).

### 2.4 Hold frames
- A line that must be read: hold 0.5 s plus 0.3 s per word. The last line of the film: at least 2 s. A one- or two-word chapter title can hold 0.4 s (HyperFrames). motion-library is more conservative: at least 0.8 s after each line settles, and at least 20 frames for a push or pull scene change. Both lead to the same rule: **compute by word count first, then take the larger value**.
- Pause 0.3-0.75 s before a payoff, then play the payoff at normal speed (HyperFrames).
- After a title settles, keep it dead still and move the motion to the next element or the background camera. A title that still drifts or scales after it settles is a mark of AI-made video (HyperFrames).
- Voice-driven: TTS runs at about 2.2 words per second. One scene is about 19 words (about 9 s), and at most two scenes reach 26 words. Each visual appears when the narration reaches it, placed in the second half of the scene. Do not put everything on screen in the first quarter and then freeze (HyperFrames film.md).

### 2.5 Entrance and exit duration
- Entrances land on a long-tail ease-out (`expo.out` / `power4.out`). Exits finish in one move. Do not slide, pause, then leave.
- Entrances that are too fast read as a glitch. Slowing the whole film by one second often fixes it (HyperFrames).
- Start offset of 0.1-0.3 s: motion at t=0 feels like a jump cut (OpenMontage motion-principles, AGPL, paraphrase).

---

## 3. Kinetic typography

### 3.1 Words per screen and reading time
- Kinetic text: 3-7 English words per scene, or 4-12 CJK characters (HyperFrames film.md).
- Titles: at most 6 words, one line, no full stop. Explainer titles can reach about 10 words (HyperFrames story.md).
- Reading time: 0.5 s + 0.3 s x word count. No source gives a conversion for CJK text. As a rule of thumb, calibrate before relying on it: count about 1.5-2 CJK characters as 1 word, then play it at phone width and adjust.
- Minimum type size: 2.6% of the short edge (about 28 px at 1080p). Title height 4-9% of frame height. A large emphasis word takes 60-90% of the width. Quiet support lines 2.5-4% (HyperFrames). With too much text, cut words. Do not shrink the type.
- On-screen text does not copy the captions: it is a digest of at most 12 characters, not a transcript of the voice-over (talkcraft layout budget, paraphrase).

### 3.2 Word-by-word and letter-by-letter entry
- Word by word: blur 6px to 0 plus opacity 0 to 1, 0.13 s, word gap 0.067 s, no movement (HyperFrames).
- Word by word from grey to ink color, gap 0.07-0.1 s, position unchanged.
- Whole-line blur to sharp: 8px to 0, 0.13-0.2 s.
- A person's name letter by letter: gap 0.1 s, opacity 0.3 to 1 with a slight blur.
- Slot-machine style, one word cycling through options: about 0.1 s per step.
- **Change the entry style within one film.** Do not give every title "fade in plus slide up" (HyperFrames).
- Hard-cut word swap (only the variable slot changes, the other words stay, no scroll and no blur) suits a hook such as "You always...". Slam-word beats show one word per screen, one verb per beat, about 0.2 s each, with the last one longest and held about 0.5 s (OpenMontage kinetic-type-beats, AGPL, paraphrase).
- Caption grouping: 2-3 words per group for high energy, 3-5 for dialogue, 4-6 for calm passages. A group appears before or with its first word, and disappears after or with its last word. No caption at 0 s: start at 0.1-0.3 s. Add a hard close at the end of every group so nothing lingers (HyperFrames captions).
- Chinese and Japanese transcripts: local transcription often returns a whole sentence as one "word". Spread the time over phrases by character count, and check the characters (HyperFrames captions).

### 3.3 Emphasis and hierarchy
- One word gets the accent color, and it must carry meaning. One accent per screen, rationed across the film (HyperFrames).
- A number as the subject: it arrives first and alone, more than twice the size of the other text, and it changes color only on the frame it settles. The unit and noun are carried in after it (talkcraft number-accent card, paraphrase). Do not let it drift after settling.
- With several big numbers on one screen, only one gets the hero treatment and the rest become inline notes (talkcraft).
- Hierarchy comes from order and size, not stacked colors: the first mover is the most important (OpenMontage).
- Emphasis devices: a marker highlight sweep, a hand-drawn circle or underline, strike-through plus replacement. Remotion has an official `@remotion/rough-notation` component set (Highlight, Circle, Underline, StrikeThrough, CrossedOff, Box, Bracket) with frame-driven progress.

### 3.4 Safe areas and vertical video
- 9:16 (1080 x 1920): keep content and captions inside y 288-1248 and x 120-888. Where the TikTok right-side button column sits, below 840 px, narrow to 780 px. The caption bottom edge is at least 672 px from the bottom of the screen. For landscape, captions sit 80-120 px from the bottom (HyperFrames vertical + captions).
- Landscape: content inside the 90% action-safe frame, captions and key text inside the 80% title-safe frame.
- Vertical type is about 1.35x the landscape size. One claim is about 8 CJK characters or 5 English words. Frame 0 is the thumbnail and must already hold a face, a result or one line of large type, never black or a logo. Many viewers watch muted, so the picture must carry the hook by itself.
- Do not center captions with `left:50%; translateX(-50%)` (edges get clipped). Use a full-width container with centered text (HyperFrames captions).

### 3.5 Text behind a person
Matte first, then layer: video, then text, then the person cutout. Large text looks best when the head covers 30-55% of it. Below about 15% it looks like it floats, and above about 65% it gets eaten. Heads move, so measure the overlap inside each caption's own time window (HyperFrames captions). Measure it; do not estimate.

---

## 4. Camera language and anti-slideshow

**Four causes of the slideshow feel** (talkcraft cinematography, paraphrase): there is no camera layer; elements go dead after they enter; scenes flip like pages with hard cuts; layouts look like documents, and elements only come in and never leave.

Fixes, merged from the sources where they agree:

1. **Add an almost imperceptible camera.** One scale curve per shot: push 1.00 to 1.04-1.06, or pull 1.06 to 1.00. It runs continuously for the whole shot, and the last key lands after the shot ends. Writing it as a rate is easier than fixed seconds (for example 0.5% per second). After subtraction, talkcraft kept only this plus the yield state machine, and dropped idle jitter on elements, a breathing vignette and sweep lights. HyperFrames has similar numbers: a slow background-stage orbit of 3-5 degrees per second; in rhythmic passages one asset per strong beat, in calm passages one slow push of 1.0 to 1.08.
2. **Do not use breathing, floating or pulsing loops as motion.** HyperFrames lists these as "looks generated" defaults. Real continuous motion is a product UI at work, live footage playing, a character acting or a 3D world turning.
3. **Every transition needs a reason.** Use 3-5 kinds per film, each triggered by something on screen. Hard cuts belong inside a scene (punch-in). Hard cuts between scenes stay at or below 1/3. Do not cross-dissolve between two "worlds" (HyperFrames).
4. **Every shot boundary gets a treatment; no bare cuts** (talkcraft). It offers six: push-through, overexposure page flip, horizontal whip, black-shock cut, pull-back cooldown, particle dissolve. Use one per boundary. In a 100 s film, 5-7 boundaries; repeating one type is more coherent than using all six. Use the black-shock cut once per film, for the biggest reversal.
5. **One lead per beat, and it yields when done.** There are three ways to yield: a real exit (never referenced again), demotion that keeps it on the layout (darkened and shrunk but still counted in the on-screen budget), and, in a long take, the camera moving away. A demotion recipe: within 0.5 s scale to 0.92, move up, drop brightness by about two thirds, blur 3px (talkcraft, concept paraphrase).
6. **Rotate layouts.** The same "presentation" card may not appear in 3 shots in a row, and may fill at most 1/3 of the film. Change at least one of figure form x position, or asset container, every 3 shots in a row. The same B-roll clip does not appear in two adjacent shots (talkcraft rule 9).
7. **New elements enter only on semantic beat boundaries**, not one new element per sentence. Keep one empty quadrant in every shot (talkcraft).
8. **Images always get a motion treatment**: perspective tilt (rotationY about +/-8 degrees, `transformPerspective` 1200), slow Ken Burns (1 to 1.04), a device frame, foreground elements layered at different depths (OpenMontage motion-principles, paraphrase). **Do not replace a real UI with a code mock-up.** Use real screenshots for the real product and draw only schematics (HyperFrames launch; talkcraft's hard rule on real images).
9. **Use real-world material.** For maps, use real imagery with a pre-baked camera move, not vector outlines (HyperFrames film.md).
10. **Speed cap for pans.** For a long-take world canvas, camera speed is at most 1.5 screen widths per second. Design the layout so half-built sections never come into view mid-move (talkcraft).
11. **At least two focal points and three layers per frame**: a background treatment (glow, large type, color block), foreground content, and an accent (divider, label). A hero word takes 60-80% of the width. Do not carry a centered web-page stack into video (OpenMontage). Note that HyperFrames lists "small elements floating on black", "glass cards", "three cards side by side", "KPI grid" and "logo stuck in a corner" as banned defaults. The two sources disagree on whether a background needs a glow. **Follow HyperFrames's numeric ban list**, because it is based on measured official films. Use OpenMontage's glow advice only when the brand already has one.

---

## 5. Easing and spring values in video

### 5.1 Assign easing by role (HyperFrames, Apache-2.0)
- Arriving (entrance): `expo.out`, `power4.out`, long tail.
- Camera moves and full-screen color changes: ease at both ends (`power2.inOut`).
- Push-through and exits: accelerate (`power3.in`).
- Use linear only for rotation, progress bars and motion where constant speed is the point.
- Not every tween in a film may be `power2.out` at 0.5 s. OpenMontage's version: no more than 2 independent tweens with the same ease in one scene, and the slowest scene should be about 3x the fastest.
- Make exit and entrance eases mirror images (`power3.in` out, `power3.out` in) so speeds match at the seam.
- Easing is emotion. The same slide-in with `expo.out` reads as confident, `sine.inOut` as dreamy, `elastic.out` as playful (OpenMontage).
- Speed is weight: 0.15-0.3 s is lively or urgent; 0.3-0.5 s is professional and normal; 0.5-0.8 s is stately or luxurious; 0.8-2.0 s is cinematic or emotional (OpenMontage).

### 5.2 Spring
- Named by damping ratio (HyperFrames): 1.0 no bounce; 0.7-0.85 premium feel; 0.4-0.6 playful; below 0.3 cartoon. **Position and size may bounce. Opacity and color do not.**
- Remotion `spring()` defaults (official docs, checked 2026-12-08): mass 1, damping 10, stiffness 100. Raise damping to remove the bounce. The official skill file recommends a high damping value (200) for a no-bounce spring.
- Conversion (derived, standard second-order formula zeta = damping / (2 x sqrt(stiffness x mass)), not a number from the source): with stiffness 100 and mass 1, the default damping 10 gives zeta 0.5 (the playful band, which is why Remotion's default looks bouncy). zeta 0.7 needs damping 14, 0.85 needs 17, 1 needs 20. Damping 200 gives zeta 10: overdamped, no bounce. So **Remotion's defaults look cartoonish in a business film**. Set damping to 14-17 on purpose.
- To make a spring finish in a fixed number of frames, use the `durationInFrames` parameter (official), then call `measureSpring()` to see the real settling time. For scale animations in Remotion, add `output: 'perceptual-scale'` to correct the perception that bigger things feel slower (official skill file, paraphrase).
- Recent GSAP built-ins: `elastic.out(1, 0.5)`, `back.out(1.4)`. motion2code's experience restoring AI-made clips: for a pop-in use `back.out(2-3)` at 0.15-0.25 s, and for a landing wobble use `elastic.out(1, 0.35)` (MIT).
- Exit with overshoot: `back.in(1.7)`, 0.2-0.3 s (motion2code).

### 5.3 Motion blur
- Fast 2D moves get blur: peak 6-12px for text-sized elements, 15-20px for full screen. Horizontal moves use horizontal blur only. The peak is on the fastest frame (HyperFrames).
- Remotion has `@remotion/motion-blur`, and transitions carry their own `motionBlur={{shutterAngle:180, samples:16}}` (official skill file). HyperFrames has a render-time `data-motion-blur="on"`, and its author notes the cost is significant.

---

## 6. QA

### 6.1 Three machine gates and one human gate
1. **Contract and static check.** HyperFrames `check` reports: a line held too briefly (line_unread), more than 3 s with nothing changing (dead_stretch), text under 2.6% of the short edge (text_below_floor), an empty first frame (first_frame_empty, bad for social thumbnails), 15 s or more of silence (film_silent), and a blank span of 0.5 s or more between two hard cuts (blank_span). A warning is a problem, not a rule: fix it, or write down why it stays. Without this tool, do the same checks by sampling frames manually.
2. **Motion assertions.** A `<name>.motion.json` file holds appearsBy, before, staysInFrame and keepsMoving, and check verifies them on the seeked timeline (HyperFrames). Without the tool, use a script to sample `t=0, 0.5, 1, end` and compare positions.
3. **Frame sampling.** One frame at the start plus midpoint of each scene, one at every beat, one 0.2 s before and after each cut, and a contact sheet of the beat frames at phone width (360 px) (HyperFrames `snapshot --review`).
4. **Human gate (strict director mode).** Describe each beat in one sentence, as "what would a stranger say". An object you cannot describe is P0. Then ask: can the subject be separated from the background (enough luminance difference), are there two visual focal points, does the text crowd an edge or sit under platform UI, is it readable at phone size, and with the captions covered can you still tell the story from the picture alone? Write one issue per line: `t=4.2s · position · problem -> exact fix · what stays unchanged`, grouped P0/P1/P2, with no scores (HyperFrames review.md).

### 6.2 Frame-by-frame comparison (when restoring or cloning)
- motion2code's `frame_diff.py` pairs the source video with the code render side by side, by default one pair every 0.5 s, and writes the 5 worst moments into `diff.json`. At transitions, zoom in with `--every 1/24`. For a well-restored flat vector clip, the difference is under 10 on still frames and 10-30 during fast motion, and **above 40 means the shape, color or beat is wrong** (MIT, quotable). The score is for ranking, not a verdict.
- `check_anim.py --runtime` checks the contract, loop seam, determinism, console errors and whether the page goes online.
- Hand over an honest list of differences ("one texture simplified, two beats merged"). Do not write "pixel-identical".
- Others: HyperFrames `snapshot --against ref.mp4` makes a side-by-side comparison sheet. motion-library's `make_ripomatic.py` assembles a rough cut from the reference clip to confirm rhythm.

### 6.3 Common failures (merged from four sources)
| Failure | How to spot it | Fix |
|---|---|---|
| Every ease is the same | keyframes show one curve everywhere | Assign by role (section 5.1); at most 2 identical eases per scene |
| Elements all enter at once | Everything is on screen in the first quarter | Order them: the first mover is the most important; 30-50% overlap; total stagger under 0.5 s |
| Text flickers or lingers | Old text still visible in frames around the cut | Hard-close each caption group with `set`; do not fade the container and the words at the same time (opacity multiplies and shows as a "jump") |
| Dropped frames or stutter | Two renders differ | Do not measure layout in onUpdate or rAF; do not put two timelines on one property; rendering must be deterministic |
| Wrong font on frame 0 | The first frame shows the fallback font | Load all fonts explicitly before `seek(0)` (lesson from motion-graphics-skills) |
| A name declared twice causes a blank page | The page is entirely empty | Declare each constant once; paste the red error back |
| Position or speed mismatch at a cut | Sample 0.2 s before and after the cut | Move in the same direction on both sides with mirrored speed; do not let the entrance settle into total stillness (land at 1.03 and let the slow push take over) |
| Fade-in and fade-out mixed on opacity | A pop | Fade one layer only |
| An abstract object is unreadable | "Those bars are mirrors" needs explaining | Draw material and detail until it reads without a label (HyperFrames) |
| Text under platform UI | Vertical contact sheet | Safe areas in section 3.4 |
| Sound does not land on the picture | Measure the peak position | Picture 1 frame before sound; measure the sound, do not trust how it feels |
| Silent film | check reports film_silent | Add music and action sounds to any story over 15 s |
| Reviewers say "passes" but ordinary viewers do not understand | Ask two fresh sessions to play ordinary viewers and retell the topic | Run a comprehension test; when the verdicts conflict, trust the viewers |

---

## 7. Brief template: a 15-30 s motion video

Hand the whole block below to the agent (placeholders in `[ ]`). The style follows HyperFrames's SPEC idea: replace every adjective with a number.

```
Goal: [one sentence: what the viewer remembers or does after watching]
Audience and platform: [who, where they watch, muted or not]  Aspect: [1920x1080 | 1080x1920]  Frame rate: 30fps
Length: [seconds] x 30 = [frames]; with music, give BPM and frames per beat (frame of beat i = round(i*30*60/BPM))
Tool: [HyperFrames | Remotion]. Contract: a frame depends only on time; no Date.now, unseeded random, network, timers or infinite loops;
      write all timing in seconds and multiply by fps; load fonts explicitly; use relative paths for assets.

Assets: real product screenshots, logos and fonts come from [path]. Where none exist, use boxes labeled "placeholder". Do not draw a fake UI. Data comes from [source]. Do not invent numbers.

Look (give a number for each): background [hex], ink [hex], accent [hex] (used only for [which word / which beat]);
  heading font [name], weight, size [4-9% of frame height], tracking; body text at least 2.6% of the short edge
Motion (write easing by role, not all the same): entrance [expo.out 0.4-0.6s]; camera / full-screen color change [power2.inOut];
  exit [power3.in, 50-60% of the entrance]; spring damping ratio [0.7-0.85, position/scale may bounce, opacity/color may not];
  word gap [0.06-0.12s], list item gap [0.04-0.08s]; neighbouring elements overlap 30-50%

Storyboard (one row per shot, no simultaneous entrances):
  [frame range] | lead (one) | the one big move in this shot | what the viewer reads (reading window = 0.5s + 0.3s x words) | sound | handoff to the next shot (transition name + reason)
  Requirements: frame 0 is the hook (a face, a result or one line of large type), not black and not a logo; something new every 2-4 s;
        every shot has a very slow camera push or pull (about 0.5% per second); every boundary has a transition treatment, 3-5 kinds, hard cuts at most 1/3;
        pause 0.3-0.75s before the payoff; the last line holds at least 2s;
        at most 3 subject groups on screen, one empty quadrant per shot, on-screen text at most 12 characters and not a copy of the captions.
Sound: [music BPM / start point; which on-screen actions get effects; hits start 1-6 frames early with the hit frame instant]; level starts at -14 LUFS, music 12-24 dB under voice; on muted platforms the text and picture must carry all the information.

Banned defaults (list these first, then add what actually shows up after rendering): small elements floating on black, glow/particle decoration, purple-blue gradients, glass cards, three cards side by side, KPI grid,
  everything centered, everything fading in and sliding up, titles that drift or scale after settling, breathing or pulsing loops, logo in a corner.

Self-check before delivery (paste results; do not just say "done"):
  1. Static check reports 0 errors, and every warning is fixed or has a written reason to stay;
  2. Export a contact sheet: start + midpoint of each scene, every beat, 0.2s before and after each cut, beat frames at phone width 360px;
  3. Describe each beat frame in one sentence in a stranger's voice; with captions covered, can the story be retold from the picture alone;
  4. Check the position of key elements at 0.5s, 1s and the end (numbers, not by eye);
  5. Measure the sound: peak positions and loudness; state which values were measured and which were only seen;
  6. Write REVIEW.md: the creative decisions made, what was measured, the weakest shot, the warnings kept and why.
```

Key points for a second brief type, **restoring a reference clip** (the motion2code approach): first extract frames (one every 0.25 s), get an exact color palette, and write a shot table (per beat: time range, what each shape does, the easing, what it turns into). Drive everything from one timeline. Make the first and last frames equal. Compare side by side every 0.5 s, and frame by frame at transitions. Hand over an honest list of differences.

---

## Sources

| Source | URL | Stars (2026-12-08, gh api) | License | Checked | Short quotes |
|---|---|---|---|---|---|
| HyperFrames | https://github.com/heygen-com/hyperframes | 97258 | Apache-2.0 (LICENSE file seen) | 2026-12-08 | Yes, with attribution |
| Remotion official agent skills | https://github.com/remotion-dev/skills | 8985 | No LICENSE file in the repo (GitHub shows null); the Remotion core license is custom (remotion-dev/remotion shows NOASSERTION) | 2026-12-08 | No, paraphrase only |
| Remotion docs, spring() | https://www.remotion.dev/docs/spring | n/a | Docs site, terms not checked | 2026-12-08 | No; only the factual default values are restated |
| video-talkcraft | https://github.com/Vincentwei1021/video-talkcraft | 2725 | PolyForm Noncommercial 1.0.0 (LICENSE file seen; commercial use needs permission) | 2026-12-08 | **No**, concept paraphrase only |
| motion2code | https://github.com/lovisdotio/motion2code | 376 | MIT | 2026-12-08 | Yes |
| motion-graphics-skills | https://github.com/charlie947/motion-graphics-skills | 942 | MIT | 2026-12-08 | Yes |
| OpenMontage | https://github.com/OpenMontageInc/OpenMontage | 86262 | AGPL-3.0 | 2026-12-08 | **No**, paraphrase only (only 4 files from hyperframes-animation / hyperframes-creative were read) |
| motion-library-skill | https://github.com/ronkenx9/motion-library-skill | 68 | MIT | 2026-12-08 | Yes |
| awesome-motion-design-agent-skills | https://github.com/frankxai/awesome-motion-design-agent-skills | 342 | CC0-1.0 | 2026-12-08 | Yes |
| claude-animation-skills (supplementary, directory listing only) | https://github.com/artemnovitckii/claude-animation-skills | 2220 | MIT (LICENSE seen) | 2026-12-08 | Yes (not read in depth) |
| dotLottie Web | https://github.com/LottieFiles/dotlottie-web | 977 | MIT | 2026-12-08 | Yes |
| Rive React (one of the Rive runtimes) / docs | https://github.com/rive-app/rive-react ; https://rive.app/docs/runtimes/data-binding | 1200 | MIT (repo); docs site not checked | 2026-12-08 | Repo yes; docs no |
| Motion Canvas | https://github.com/motion-canvas/motion-canvas | 20825 | MIT; last push 2026-07-02 | 2026-12-08 | Yes |

Not obtained or not read in depth: the Rive state machine docs page (the fetch returned only a table of contents, no body) and the dotLottie state machine docs page (the fetch returned the portal home page). The Rive and dotLottie capability descriptions in section 1 therefore come only from their READMEs and doc summaries. A supplementary `gh search` over the last 60 days returned only low-star results (under 35 stars, apart from claude-animation-skills and HyperFrames-adjacent repos), so none were used.
