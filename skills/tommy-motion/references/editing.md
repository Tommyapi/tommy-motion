# Editing motion: cuts, transitions, beat sync, ramps, captions (checked 2026-12-08)

Source notes. Numbers tagged "HF" or "ML" come from HyperFrames and motion-library (files read). Numbers tagged "rule of thumb, calibrate before relying on it" are general editing practice with no source that gives a value. Measure them on a finished cut before relying on them. ffmpeg filter names and parameters were checked with `ffmpeg -h filter=` on an ffmpeg build from 2026-02-28 (version N-123074). Menu names for Jianying/CapCut/Premiere/DaVinci were not checked online. They are common names, and the real UI wins if it has changed (marked unverified).

Frame counts assume 30 fps.

## 1. Cut types and when to use them
| Type | How | Use it when | Do not use it when |
|---|---|---|---|
| Hard cut | Join directly, no treatment | Punch-ins inside a shot, a new angle of the same scene; in a rhythmic section cut every 0.13-0.8 s (HF); at most 1/3 of the seams between beats may be hard cuts (HF) | Between two "worlds"; when direction or speed does not match across the cut (a jump) |
| J cut | The next shot's sound starts first while the picture is still the previous shot | Dialogue or talking head leading into the next topic; narration that mentions the next picture early (HF handles this as a separate `<audio>` track) | Silent films |
| L cut | The previous shot's sound continues over the next picture | Reaction shots; letting what is heard land on the new picture | When the sound conflicts with the new picture |
| Match cut | The two shots share shape, position or direction of motion | Carrying a concept across (circle to circle, hand to hand). HF: cut on the fastest frame, with direction and speed matching on both sides. Click to new screen is a match cut on the click rebound, with the new screen slightly larger and then settling | Forcing it when there is no geometry to match |
| Jump cut | Same camera position, a pause or slip removed, picture jumps slightly | Talking head, taking out breaths; alternate 5-8% zoom to hide the jump (rule of thumb, calibrate before relying on it) | When continuous action must be shown |
| Smash cut | Quiet, then suddenly loud or a strong picture | A reversal or a joke; leave one real silence before it (ML: at least one real silence before a big reveal) | Using it several times in one film wears it out (talkcraft limits its black-shock cut to one use for the same reason) |

## 2. Transitions (frames at 30 fps; `xfade` names checked on the ffmpeg build above)
| Transition | Length | Use it when | Do not use it when | ffmpeg | Remotion | Jianying/CapCut · Premiere · DaVinci (menu names unverified) |
|---|---|---|---|---|---|---|
| Whip pan | 9-15 frames; blur 8px; settle in 10 frames | Parallel items, fast pace (talkcraft values; HF 0.13-0.3 s) | Slow narrative, formal pieces | `xfade=transition=slideleft` (no blur; add `gblur`/`boxblur` during the transition window) | Custom presentation + `motionBlur` | Whip/blur-slide transition · Cross Zoom / Push (Smooth Cut is not this) · DaVinci Push/Slide plus blur |
| Zoom transition | 18-30 frames | Concept to detail, click to new screen | When the subject of the two pictures is not centered | `xfade=transition=zoomin`; or `zoompan` zoom-in on the outgoing shot, then `fadeblack` | Custom scale with `springTiming` | Zoom transition · Cross Zoom · Zoom |
| Mask wipe | 12-18 frames | Wiping to the next shot with a shape from the picture (arrow, door, brush stroke) | When there is no prop to justify it | `xfade=wipeleft/diagtl/circleopen/horzopen/...`; or `alphamerge`/`maskedmerge` with your own mask | `clipPath` progress; `@remotion/transitions` wipe | Wipe · Wipe / Iris · Wipe / Gradient Wipe |
| Light flash | 4-8 frames (flash 2-3 frames) | Hit points, rising energy. Remotion has an official light-leak overlay, which **does not shorten the total length** | Serious or educational pieces; photosensitivity risk, so keep flashes neither too fast nor too bright (rule of thumb, calibrate before relying on it) | `xfade=transition=fadewhite`; or overlay a light-leak clip with `blend=screen` | `TransitionSeries.Overlay` | Light/flash · Film Dissolve + Dip to White · Flash |
| Glitch | 6-12 frames | Tech or glitch looks | When it clashes with the brand; once per film (rule of thumb, calibrate before relying on it) | `xfade=transition=pixelize` or `hblur`; RGB split with `rgbashift`/`chromashift` | Per-frame random (must be seeded; no `Math.random`) | Glitch · Glitch preset · Glitch plugin (Fusion in DaVinci) |
| Shape transition | 12-20 frames | Circle, diagonal or slice wipes that carry a brand shape | When the shape has nothing to do with the content | `circleopen/circleclose/vertopen/diagtl/hlslice/...` | `clipPath: circle()` (click iris 5 frames, HF) | Circle/shape transition · Iris Round · Iris |
| Seamless transition (object becomes the world) | about 20 frames | Making it feel like one continuous take | When the footage has no object to carry across | No single filter; build from `zoompan` + `xfade=fadefast` | talkcraft card 32 | Needs keyframed zoom + mask; Jianying "seamless transition" templates |
| Dip to dark | Darken about 40% over the 3 frames before the cut (HF) | Making a hard cut look intentional | n/a | `fade=out` / `curves` over the first 3 frames | `brightness()` | Fade in/out (over black) · Dip to Black · Dip to Color |

`xfade` usage (checked): `offset` = previous clip length minus transition length. The second input must have the same frame rate and resolution.
```bash
# Two 5 s clips, 30 fps, 0.5 s (15 frame) transition -> offset=4.5
ffmpeg -i a.mp4 -i b.mp4 -filter_complex "[0:v][1:v]xfade=transition=wipeleft:duration=0.5:offset=4.5[v]" -map "[v]" out.mp4
# xfade transition names available in that ffmpeg build (2026-02): fade wipe* slide* circlecrop rectcrop distance fadeblack fadewhite radial smooth* circleopen circleclose vertopen vertclose horzopen horzclose dissolve pixelize diag* hlslice hrslice vuslice vdslice hblur fadegrays squeezeh squeezev zoomin fadefast fadeslow *wind cover* reveal*
```
Seam principle (HF and talkcraft agree): move in the same direction on both sides with mirrored speed (exit `power3.in`, entrance `power3.out`). Use 3-5 kinds of transition per film, each with a reason visible on screen.

## 3. Beat sync
- Formula: frames per beat = fps x 60 / BPM. Frame of beat i = round(i x fps x 60 / BPM). Do not add up rounded beat lengths (HF: at 128 BPM and 30 fps, summing 32 beats drifts by 2 frames).
- Examples (derived): 120 BPM at 30 fps = 15 frames per beat; 128 BPM = 14.06 frames per beat; 140 BPM is about 12.86 frames per beat.
- How many beats between cuts (rule of thumb, calibrate before relying on it; no source gives a value): fast songs cut every beat (montage), normal songs every 2 or 4 beats (one bar), slow songs every 8 beats. **Cut on the beat, change layout on the bar line** (HF).
- Cutting on a strong beat: the picture motion starts 1-6 frames (40-190 ms) early, and the hit frame itself is instant (HF). The sound peak lands 1 frame after the picture (HF sound).
- Tools: `ffmpeg -i music.wav -af astats` does not detect beats. Use librosa or aubio for beat detection (motion-library's `beat_grid.py` does tempo plus first beat, MIT, not run here). When confidence is low, cut on energy changes.
- Jianying: "beat marking" / CapCut "Beats" marks beats automatically. Premiere: place markers (M) by hand. DaVinci: Beat Markers on the Fairlight/Edit page (unverified).

## 4. Speed ramps
- Constant speed: `data-playback-rate` 0.1-10 (HF; pitch preserved with the picture). Curved speed: a rate channel on the timeline (HF `data-automation`).
- ffmpeg: `setpts=PTS/2` (2x), `setpts=PTS*5` (0.2x; add frame interpolation `minterpolate=fps=30` or it stutters). For audio use `atempo=2.0` (a single atempo accepts 0.5-100; below 0.5, chain them, `atempo=0.5,atempo=0.5`. This was not checked item by item on that build, so run it once before relying on it).
- Curve shape (rule of thumb, calibrate before relying on it): a slow-fast-slow bell. Go from 1x to 0.2x in about 6-9 frames with `power2.in`, hold 0.2x for about 6-15 frames, then go to 1-2x in about 6 frames. Put the slow part on the highest point of the action, and pair it with a riser leading in and a hit landing out (see section 8).
- When not to use it: speech and talking head (pitch changes unless pitch is preserved); more than 2-3 times in one film.
- Remotion: `<OffthreadVideo playbackRate={}/>`. For a curved ramp, integrate time frame by frame yourself to compute `startFrom`, or bake it first with `ffmpeg setpts`.
- Jianying "curve speed" · Premiere "Time Remapping" · DaVinci "speed curve / Retime Curve" (unverified).

## 5. Punch-in and Ken Burns
- Punch-in: scale 1 to 1.1-1.15 over 4-6 frames with `power3.out`, landing on a word or beat. Put the person and the matte in the same wrapper (HF captions; the value range is a rule of thumb, calibrate before relying on it).
- Alternating zoom on talking head: alternate sentences at 1.0 and 1.08 to hide jump cuts (rule of thumb, calibrate before relying on it).
- Ken Burns: 1 to 1.04 over the whole clip (OpenMontage, paraphrase), or 1.0 to 1.08 in a calm section (HF). Speed is on the order of 0.5% per second (talkcraft).
- ffmpeg zoompan (parameter names checked):
```bash
# One image, 5 s at 30 fps, slow push 1 -> 1.08 centered. s must state the output size; zoompan's d is the number of output frames per input frame
ffmpeg -loop 1 -i img.jpg -vf "scale=3840:-2,zoompan=z='1+0.08*on/150':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1920x1080:fps=30" -t 5 out.mp4
```
Scaling the input up before zoompan reduces shake (rule of thumb, calibrate before relying on it). In Remotion: `scale = interpolate(t,[0,dur],[1,1.06])`. Jianying "scale keyframes" · Premiere "Motion > Scale keyframes" · DaVinci "Inspector > Zoom keyframes" (unverified).

## 6. Talking-head pacing
- Removing pauses: compress silence of 0.7 s or more to 0.35 s, and leave 0.25 s at the head and 0.5 s at the tail (talkcraft voice_trim, concept paraphrase; it only trims filler inserted outside the script and never cuts words inside the script). For real recordings, **cut the audio first, then make timestamps**. The order cannot be swapped.
- Change the scene every N seconds: a visual change every 3-6 s is a common talking-head rule of thumb (rule of thumb, calibrate before relying on it). For vertical video, a new beat every 2-4 s (HF).
- B-roll: cut in on a semantic beat, not one new clip per sentence (talkcraft). The same clip does not appear in two adjacent shots and appears in at most 2 shots per film. Prefer real images, and use motion graphics only when no real image can be found (the concept of talkcraft's hard rule on real images). Do not cover the face with cards (HF overlays).
- Vertical hook: frame 0 is a face, a result or large type, and something changes or a question is raised within 1 s (HF vertical).
- Jianying "smart talking-head cut / delete pauses" · Premiere "Text-Based Editing" plus "Remove silence" (Enhance Speech / automatic silence detection) · DaVinci "Smart Detect / Silence Detection" (unverified). ffmpeg: `silencedetect=noise=-35dB:d=0.6` (used in HF captions; real speech is about -16 to -26 dB).

## 7. Caption animation
- Words per screen: 2-3 words per group (high energy), 3-5 (dialogue), 4-6 (calm). CJK: about 8 characters for one claim in vertical video (HF). Full-screen titles: at most 6 words.
- Word-by-word highlight: the current word lights up and the others stay as they are (talkcraft card 7). Bounce: position and scale may bounce (zeta 0.7-0.85), opacity does not. Emphasized word: scale 1.1-1.2 once, and **divide the max width by the scale factor** so it does not overflow (HF fitText: maxWidth divided by the enlargement ratio).
- Safe area: landscape captions 80-120 px from the bottom; vertical y 288-1248, with the caption bottom edge at least 672 px from the bottom (HF).
- Background logic: where the luminance behind the text is under 60, use screen; 60-180, use overlay; over 180, use normal with an opaque color. For footage brighter than 60, put a 30-40% scrim under the text, not a full-width black bar (HF).
- Caption sync with narration: use word-level timestamps. After transcription, treat the script as the truth (talkcraft). Whisper invents "Thank you." on silence, so delete words inside trailing silence (HF).
- Burning captions with ffmpeg: `-vf subtitles=cap.ass` or `ass=`. For Remotion captions, see the official remotion-captions skill. Jianying "smart captions / script match" · Premiere "Captions + speech to text" · DaVinci "Transcribe / Subtitles" (unverified).

## 8. Sound effects placed against picture
| Effect | Placement | Frame convention |
|---|---|---|
| whoosh | A scene cut or a fast move of a large card (HF) | The attack starts about 3-6 frames before the motion starts, with the peak around the cut |
| hit / impact | Strong beat, a word settling, a badge popping in | The peak lands **1 frame after the picture**; the hit frame is a `set` with no easing (HF) |
| riser | One payoff or the brand logo, once per film (HF) | Length = number of frames to the hit, ending exactly on the hit |
| tick / click | Letter-by-letter reveal, a real click (HF) | Click sounds only for real cursor clicks that appear on screen |
- Each effect sits 3-6 dB above the bed. A bed whose energy is concentrated below 150 Hz is inaudible on phone speakers (HF). Keep 3-6 samples per effect, vary pitch by +/-3-8% and level by +/-1.5 dB, and use the same file no more than about 4 times in 30 s (ML). Final mix about -14 LUFS and at most -1 dBTP (ML).
- Measure the peak position. HF provides `hyperframes audio <file> --json`. The general method is `ffmpeg -i fx.wav -af astats=metadata=1:reset=1`, or find the peak with numpy. For ffmpeg delay use `adelay=120|120` (milliseconds; a known filter, parameters not rechecked on that build).
- Jianying "sound effects" library / Premiere "Essential Sound" / DaVinci "Fairlight" (unverified).

---

## Sources

| Source | URL | Stars (2026-12-08, gh api) | License | Checked | Short quotes |
|---|---|---|---|---|---|
| HyperFrames | https://github.com/heygen-com/hyperframes | 97258 | Apache-2.0 (LICENSE file seen) | 2026-12-08 | Yes, with attribution |
| Remotion official agent skills | https://github.com/remotion-dev/skills | 8985 | No LICENSE file in the repo (GitHub shows null); the Remotion core license is custom (remotion-dev/remotion shows NOASSERTION) | 2026-12-08 | No, paraphrase only |
| video-talkcraft | https://github.com/Vincentwei1021/video-talkcraft | 2725 | PolyForm Noncommercial 1.0.0 (LICENSE file seen; commercial use needs permission) | 2026-12-08 | **No**, concept paraphrase only |
| OpenMontage | https://github.com/OpenMontageInc/OpenMontage | 86262 | AGPL-3.0 | 2026-12-08 | **No**, paraphrase only |
| motion-library-skill | https://github.com/ronkenx9/motion-library-skill | 68 | MIT | 2026-12-08 | Yes |
| ffmpeg filters (xfade, zoompan, setpts) | https://ffmpeg.org/ffmpeg-filters.html | n/a | License depends on the build (LGPL or GPL); which one the checked build used was not verified | 2026-12-08 | Filter names and parameter names only; no code copied. Checked with `-h filter=` on build N-123074 (2026-02-28) |

Jianying/CapCut, Premiere and DaVinci menu names were not checked online.
