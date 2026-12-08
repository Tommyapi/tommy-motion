# tommy-motion

给编码智能体用的动效技能包。一个技能管四件事：产品界面微交互、网页动效、视频动效包装、视频剪辑节奏。内容从公开的顶尖资料里蒸馏出来，每个数字都标了出处，另外带一个小命令行，能直接检查写出来的动效有没有犯常见错误。

[English](README.md)

## 为什么做这个

智能体写动效，翻来覆去就那几种毛病：所有东西一个缓动往上淡入，时长拖得太长，直接去动 `width`、`top`，不管「减少动效」设置，元素全部同时进场。tommy-motion 把高手们公认的数字和规矩交给智能体，再用体检工具在人看到之前把这些错拦下来。

## 里面有什么

- `skills/tommy-motion/SKILL.md`：技能本体。先判断是哪类动效活，再判断该不该动，用什么数字，选什么引擎，最后怎么验收
- `references/ui-motion.md`：界面动效。什么时候别动，时长、缓动、弹簧、编排、手势、性能、无障碍，29 条反模式，弹窗、抽屉、提示、标签页、列表、开关等逐个给参数
- `references/web-stack.md`：网页实现栈，版本 2026-12-08 当天核实。CSS 原生（滚动驱动、View Transitions、`@starting-style`、`linear()`），Motion 15，GSAP 3.15，anime.js 5，Lenis，React `<ViewTransition>`，three.js，滚动驱动视频
- `references/video-motion.md`：视频动效包装。Remotion、HyperFrames、Motion Canvas、Lottie、Rive 怎么选，节奏、动态排版、镜头、质检、任务书模板
- `references/editing.md`：剪辑动效。切法、转场、卡点、变速、推镜头、口播节奏、字幕动画、音效对位
- `references/recipes.md`：71 张配方卡，带帧数、缓动和短代码
- `references/review.md`：怎么验收动效：静态体检、逐帧看、Playwright 采样、联系表、和参考逐帧对比
- `skills/tommy-motion/tokens/`：时长、缓动、弹簧，JSON 和 CSS 变量两种格式，弹簧已经烤成 CSS `linear()` 曲线
- `skills/tommy-motion/assets/ui-kit.css`：纯 CSS 界面动效包（演示页在 `examples/index.html`），每个效果都带减少动效的降级
- `bin/cli.js`：`lint`、`spring`、`tokens`、`beats`、`readtime` 五个命令，零依赖

## 装技能

Claude Code：

```bash
git clone https://github.com/Tommyapi/tommy-motion.git
cp -r tommy-motion/skills/tommy-motion ~/.claude/skills/
```

Codex、Cursor 等读 `SKILL.md` 目录的智能体，把 `skills/tommy-motion` 拷进它们的技能目录就行，也可以用 `npx skills add Tommyapi/tommy-motion`。

## 用命令行

要 Node 18 以上，不用安装：

```bash
npx github:Tommyapi/tommy-motion lint src/                      # 查动效反模式
npx github:Tommyapi/tommy-motion spring --duration 0.4 --bounce 0.2   # 弹簧转 CSS
npx github:Tommyapi/tommy-motion tokens > motion-tokens.css     # 导出 CSS 变量
npx github:Tommyapi/tommy-motion beats --bpm 128 --fps 30       # 卡点帧号，按拍单独算，长片不漂
npx github:Tommyapi/tommy-motion readtime "一句字幕" --fps 30    # 字幕至少要停多久
```

`lint` 有错误时退出码是 1，可以直接放进 CI。

## 常用数字

| 场景 | 时长 | 缓动 |
|---|---|---|
| 按钮按下，缩到 0.97 | 120 ms | (0.23, 1, 0.32, 1) |
| 气泡提示 进/出 | 150 / 50 ms | 缓出，从 0.98 放大 |
| 下拉、弹出菜单 | 250 / 150 ms | 缓出，从 0.97 放大，原点在触发按钮 |
| 弹窗 | 250 / 150 ms | 缓出，从 0.96 放大 |
| 轻提示 toast | 350 / 250 ms | 缓出 |
| 边缘抽屉 | 500 ms | (0.32, 0.72, 0, 1) |
| 标签页、折叠面板 | 250 ms | (0.22, 1, 0.36, 1) |
| 逐个入场间隔 | 30-80 ms，整组不超过 300 ms | |
| 减少动效时 | 150 ms 只变透明度 | ease |

视频这边最要紧的几条：缓动按角色分，不要一条曲线用到底；每个镜头加一点慢推，元素落定后就别再晃；卡点帧号用 `round(i × fps × 60 / BPM)` 按拍算；字幕停留 0.5 秒加每词 0.3 秒，最后一句至少 2 秒，中文每屏 4 到 12 个字。

## 出处和许可

每份参考文件末尾都有出处表：网址、许可证、核实日期、能不能短引。没有开放许可的来源（博客、Apple HIG、transitions.dev 的动效库、video-talkcraft、OpenMontage、Remotion skills）只转述，不照抄；数字标明出处。完整致谢见 [NOTICE.md](NOTICE.md)。

## 打赏

觉得有用的话，欢迎按 [README](README.md#support--打赏) 里的地址打赏，请按表里对应的网络转对应的币种。

## 许可证

MIT，见 [LICENSE](LICENSE)。
