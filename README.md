# tommy-motion

Motion design for coding agents. One skill that covers product UI micro-interactions, web page motion, motion graphics for video and video editing, built from what the best public sources agree on, plus a small CLI that checks the result.

[中文说明](README.zh-CN.md)

Agents write the same motion over and over: everything fades up with one easing curve, durations run long, `width` and `top` get animated, nobody handles reduced motion, and every element enters at once. tommy-motion gives the agent real numbers with sources and a linter that catches those mistakes before a human has to.

## What's inside

| Part | What it does |
|---|---|
| `skills/tommy-motion/SKILL.md` | The skill. Tells the agent which kind of motion job it has, whether to animate at all, which numbers to use, which engine to pick, and how to check the result. |
| `references/ui-motion.md` | Product UI: when not to animate, durations, easing, springs, choreography, gestures, performance, accessibility, 29 anti-patterns, per-pattern parameters (modal, drawer, toast, tabs, list, toggle, ...). |
| `references/web-stack.md` | Web engines with versions checked on 2026-12-08: CSS (scroll-driven, View Transitions, `@starting-style`, `linear()`), Motion 15, GSAP 3.15, anime.js 5, Lenis, React `<ViewTransition>`, three.js / R3F, scroll-scrubbed video. |
| `references/video-motion.md` | Motion graphics: Remotion vs HyperFrames vs Motion Canvas vs Lottie vs Rive, rhythm, kinetic type, camera, QA, a brief template. |
| `references/editing.md` | Editing motion: cut types, transitions, beat sync, speed ramps, punch-ins, talking-head pace, caption animation, sound effects. |
| `references/recipes.md` | 71 recipe cards with frame counts, easing and short code. |
| `references/review.md` | How to check motion: lint, frame stepping, Playwright sampling, contact sheets, side-by-side diffs. |
| `skills/tommy-motion/tokens/` | Durations, easings and springs as JSON and CSS custom properties. Springs come pre-baked as CSS `linear()` curves. `reference.json` keeps every value with its source. |
| `skills/tommy-motion/assets/ui-kit.css` | A CSS-only UI kit (press, tooltip, popover, dialog, drawer, toast, tabs, accordion, list, switch, shake) with reduced-motion fallbacks. `examples/index.html` is the demo page. |
| `bin/cli.js` | `lint`, `spring`, `tokens`, `beats`, `readtime`. No dependencies. |

## Install the skill

Claude Code:

```bash
git clone https://github.com/Tommyapi/tommy-motion.git
cp -r tommy-motion/skills/tommy-motion ~/.claude/skills/
```

Codex, Cursor and other agents that read `SKILL.md` folders: copy `skills/tommy-motion` into their skills directory, or install with the `skills` CLI:

```bash
npx skills add Tommyapi/tommy-motion
```

## Use the CLI

Node 18 or newer, nothing to install:

```bash
# find motion anti-patterns in a project
npx github:Tommyapi/tommy-motion lint src/

# turn a spring into CSS
npx github:Tommyapi/tommy-motion spring --stiffness 380 --damping 31.2
npx github:Tommyapi/tommy-motion spring --duration 0.4 --bounce 0.2
npx github:Tommyapi/tommy-motion spring --preset bouncy

# print the tokens as CSS variables
npx github:Tommyapi/tommy-motion tokens > motion-tokens.css

# cut frames on the beat (computed per beat, so a long edit never drifts)
npx github:Tommyapi/tommy-motion beats --bpm 128 --fps 30 --count 16 --every 2

# how long a caption has to stay on screen
npx github:Tommyapi/tommy-motion readtime "Ship motion that feels right" --fps 30 --last
```

Example lint output:

```
! src/menu.css:14  [no-transition-all] transition: all 300ms ease-in
    `transition: all` animates every property that changes, including layout and color you did not intend, and costs performance. List the properties.
! src/menu.css:14  [no-ease-in-entrance] transition: all 300ms ease-in
    `ease-in` starts slow, so UI feels laggy right when the user expects a response. Use ease-out for things entering or responding to input.
x src/menu.css:1  [reduced-motion-required] no prefers-reduced-motion handling found in 12 file(s)
```

The exit code is 1 when there are errors, so it works in CI. Add `--max-warnings 0` to fail on warnings too.

Example spring output:

```
stiffness 800  damping 33.94  mass 1  (ratio 0.6, bounce 0.4, overshoot 9.48%)
settles in 360 ms

transition: transform 360ms linear(0, 0.0077 1.25%, 0.0292 2.5%, ... , 1);
```

## Use the tokens

```html
<link rel="stylesheet" href="skills/tommy-motion/tokens/tokens.css">
<link rel="stylesheet" href="skills/tommy-motion/assets/ui-kit.css">
```

```css
.menu {
  transition: opacity var(--duration-dropdown-close) var(--ease-out),
              transform var(--duration-dropdown-close) var(--ease-out);
}
.thumb {
  transition: transform var(--spring-bouncy-duration) var(--spring-bouncy);
}
```

Under `prefers-reduced-motion: reduce` the file shortens durations to 150 ms and swaps springs for `ease-out` automatically.

From JavaScript:

```js
import { tokens, springToLinear, fromDurationBounce, lintText, beatFrames } from 'tommy-motion';

springToLinear(tokens.spring.default);          // { easing: 'linear(...)', durationMs: 317, ... }
springToLinear(fromDurationBounce({ duration: 0.4, bounce: 0.2 }));
```

## The numbers in one table

| What | Duration | Easing |
|---|---|---|
| Press feedback (scale 0.97) | 120 ms | (0.23, 1, 0.32, 1) |
| Tooltip in / out | 150 / 50 ms | ease-out, from scale 0.98 |
| Dropdown, popover | 250 / 150 ms | ease-out, from 0.97, origin at the trigger |
| Modal | 250 / 150 ms | ease-out, from 0.96 |
| Toast | 350 / 250 ms | ease-out |
| Edge drawer | 500 ms | (0.32, 0.72, 0, 1) |
| Tabs, accordion | 250 ms | (0.22, 1, 0.36, 1) |
| Stagger step | 30-80 ms, group under 300 ms | |
| Reduced motion | 150 ms opacity | ease |

Where each number comes from, and what Material 3, Carbon and Fluent use instead, is in `references/ui-motion.md`.

## How this compares

| Project | Focus | tommy-motion adds |
|---|---|---|
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | design-engineering taste for UI | design-system tokens side by side, web engines, video and editing, a linter |
| [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | motion principles | checked sources (two mislabelled curves corrected), runnable tools |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | GSAP API | when not to use GSAP, CSS and Motion alternatives |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | HTML-to-video renderer | renderer-neutral rhythm, type and editing rules, 71 recipes |
| [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | a library of UI transitions | its timing numbers next to the others, plus our own CSS kit |

Use them together. tommy-motion tells the agent what to do and checks it. The official skills know their own APIs best.

## Sources and licenses

Every reference file ends with a table of its sources: URL, license, date checked, and whether short quotes are allowed. Text from sources without an open license (blog posts, Apple HIG, transitions.dev's library, video-talkcraft, OpenMontage, Remotion skills) is paraphrased, never copied. Numbers are cited. Full credits are in [NOTICE.md](NOTICE.md).

## Develop

```bash
npm test                 # node --test, no dependencies
npm run build:tokens     # regenerate tokens.css from tokens.json
npm run lint:examples
```

## Support / 打赏

If this project saved you time, you can buy the author a coffee in crypto. Thank you!
如果这个项目帮到了你，欢迎用加密货币打赏支持，谢谢！

| Network | Asset | Address |
|---|---|---|
| TRON (TRC20) | USDT | `TNGdTwE6opH6rmUyoG1JUR7FSyEb4k273R` |
| Ethereum / BNB Chain / Polygon | USDT | `0x59c43144a862b351fa1086ae842d1327c9d91613` |
| Ethereum / Arbitrum / Base | ETH | `0x59c43144a862b351fa1086ae842d1327c9d91613` |
| Bitcoin | BTC | `1RS6tWXHregLfEsiPzVUCUBuhgDg5uTSV` |
| Solana | USDT | `HZguEXfTtLChNdJTxAYCbcGscaqikz8JYrEpUhEyeVd9` |

Please send only the listed asset on the listed network. Other tokens or networks may be lost.
请按表中对应的网络转对应的币种，转错币种或网络可能无法找回。

## License

MIT. See [LICENSE](LICENSE). Built by tommyapi.com
