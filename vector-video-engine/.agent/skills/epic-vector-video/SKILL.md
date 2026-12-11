---
name: epic-vector-video
description: Build reusable, data-driven 2D cel-shaded vector motion graphics videos (16:9 1920x1080 30fps) for character biographies, game lore, historical epics, and explainer stories using Remotion and HTML5 Canvas.
---
# epic-vector-video

Build deterministic, high-contrast 2D cel-shaded vector motion graphics videos inside this workspace by creating storyboard JSON files in `stories/` and modular character rigs in `src/engine/rigs/`.

## Workflow in This Workspace

0. **Mandatory 2-Step Interactive Intake Gate (Strict Order — Never Skip):**
   - **Gate 1 — Confirm Visual Style First:** Whenever the user provides a new video topic/title, **STOP before writing any copy, storyboard, or code** and ask the user which visual style they want to use (list the 3 available styles: `paintedLore` 电影级柔绘肖像风 / `cel` 三阶赛璐璐厚描边风 / `ethanEditorial` 无描边扁平渐变编辑风). Wait for the user's explicit confirmation.
   - **Gate 2 — Ask for BGM Upload Next:** Only **after** the user confirms the visual style, ask the user to upload or specify the video BGM audio file (never auto-reuse an old BGM without asking). Wait until the user uploads/confirms the BGM.
   - **Proceed Only After Both Gates Pass:** Only **after** the user has confirmed the style AND provided the BGM may you begin Step 1 (reference lookup, BGM beat analysis, copywriting, and storyboard design).
1. **Verify Visual References First (Mandatory Web Search):** 场景和人物的建模必须精美精细。在编写任何新角色 Rig 或新场景环境前，如果不清楚人物造型、服饰盔甲、武器轮廓、标志性配饰或场景地标特征，**必须先通过联网搜索查证视觉参考**，确认细节后再动手绘制，禁止凭空臆造简陋形状。
2. **Copy + Individual Storyboard Design Together:** 生成文案后，必须将**文案与每个分镜的独立设计写在一起**。每个分镜都必须有单独设计的构图、景别机位（特写/半身/全景/双人对峙等）与专属动态，**严禁画面单调、严禁只用少数几个主画面来回切换**。
3. **Search Scene References & Generate via Code:** 分镜中的每一个场景都必须先从网上搜索参考素材样式（建筑轮廓、地标细节、光影色调与氛围道具），再用代码在 `src/engine/vfx.ts` 等模块中精细生成，禁止套用粗糙或千篇一律的通用背景。
4. **BGM Lyric & Beat-Synced Cuts/Transitions:** 若提供 BGM，分镜的切换、转场与冲击帧（`startFrame`、`endFrame`、`impactFrame`）必须严格根据 BGM 的**歌词乐句或鼓点节拍**来对齐切分，确保每句歌词/重拍都有对应的转场与画面变化。
5. **Choose Visual Style Tier — Default Flagship: `references/borninlore-style-distillation.md` (`styleMode: 'paintedLore'`), or legacy `references/visual-spec.md` / `references/ethan-style-distillation.md`:**
   - **Flagship Painted-Lore Cinema Style (`styleMode: 'paintedLore'`, Recommended Default)**: Follow `references/borninlore-style-distillation.md` — **70% detail budget on portrait-grade faces** (`src/engine/rigs/portraitHead.ts` `drawPortraitHead()` with polygonal jaw, lineless sculpted nose, warm-sclera almond eyes + catchlight, auto-blink, 3/4 heroic yaw, `ageFactor` aging), **4-layer soft-painted shading** (`src/engine/cel.ts`: `softPaintedCell()`, `drawHoodShadow()`, `drawCandleLightPool()`, `drawContinuousLimb()`, `drawBrickWallVaried()`), **4-layer Z-axis parallax + animated rack-focus DOF** (`camera.rackFocus`, `camera.bgBlur`, `actor.depthLayer`), **diegetic storytelling UI** (`eraBadge`, `stickerTags`, `pointerCallouts`, `speechBubbles`, `archiveCard`), and the **Director's Storyboard Contract** (Cold Open hook <=13s, ASL 2.5–3.5s, 3-shot framing variety, visual metaphors > exposition, climax temperature contrast, structural callbacks).
   - **Thick-Outline Comic Cel Style (`styleMode: 'cel'`)**: Follow `references/visual-spec.md` — use `cel()`, `tone()`, `limbPath()`, `limbEnd()`, `boltPath()` for 8-head jointed proportions, crisp `#07080d` comic outlines, clipped 3-tone cel shading, and layered props.
   - **Lineless Flat-Gradient Editorial Style (`styleMode: 'ethanEditorial'`)**: Follow `references/ethan-style-distillation.md` — lineless linear-gradient protagonists + `1.5px` rim highlights, 3-tier character hierarchy, asymmetric left-zone serif kinetic typography, and beat-locked cut cadence. Never use flat unshaded geometric blobs.
6. **Build Modular Character Rigs & Story Worlds:**
   - Export `RigRenderer` from `src/engine/rigs/<name>.ts` (reference `alva.ts`, `luca.ts`, `hermitCast.ts` for multi-variant costumes, 8–10 expressive poses, and animated props) and register in `src/engine/rigs/index.ts`.
   - Create a dedicated `src/engine/<slug>World.ts` exporting `draw<Slug>Environment` and `draw<Slug>Vfx` (reference `hermitWorld.ts` for multi-layer architecture, perspective floors, silhouette crowds, volumetric light shafts, and additive VFX) and delegate to it from `src/engine/vfx.ts`.
7. **Author Copy + Per-Shot Storyboard & JSON:** Save the copy + per-shot table to `assets/wenan/<slug>.md` (reference `hermit-prisoner.md`), then create `stories/<slug>.json` adhering to `references/story-schema.json`, `src/types/storyboard.ts`, and the shot grammar in `references/visual-spec.md` (reference `stories/idv-hermit-prisoner-bgm.json`).
8. **Keep Math 100% Deterministic:** Never call `Math.random()` or `Date.now()` in render code. Always use `mulberry32(seed)` from `src/engine/math.ts`.
9. **Verify, Render Video & Always Generate Matching Covers:**
   - Run `npm run typecheck`, render the video with `npx remotion render src/index.ts EpicVectorVideo out/<slug>.mp4 --props=./stories/<slug>.json` (or `npm run batch`), and verify video/audio stream durations match via `ffprobe`.
   - **Mandatory Post-Render Covers:** After every video render, ALWAYS generate matching **4:3** and **3:4** series poster covers using `src/compositions/PosterCover.tsx` (`Cover4x3` and `Cover3x4` in `src/Root.tsx`) via `npx remotion still`, passing the episode's `badge`, `title`, `quote`, and actual video protagonist `actors` (e.g. `out/covers/<slug>-poster-4x3.png` and `out/covers/<slug>-poster-3x4.png`).
