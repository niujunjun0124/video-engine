# Visual Style Contract

- **Resolution & FPS:** 1920x1080 (16:9), 30fps deterministic frame-indexed rendering.
- **Dark High-Contrast Base:** Deep low-luminance backgrounds (`#05080f` to `#161024`) paired with high-saturation emissive accents.
- **Exquisite Detail & Mandatory Reference Lookup:** 场景与人物建模必须精美精细（多层服饰/甲片、标志性武器/头饰/轮廓、环境建筑与氛围层次）。制作新角色或新场景时，若对人物造型或地标特征不明确，**必须先上网搜索查证**（如角色原画、官方设定图、标志性装备与配色），严禁偷工减料或使用粗糙的几何色块替代。
- **Unique Per-Shot Storyboard & Scene Generation:** 文案与分镜必须一体规划，**每个分镜都要单独设计**（不同景别、构图、人物动态与镜头语言），严禁单调地用同一个主画面来回切换。分镜中的场景同样需要先从网上搜索素材样式后再用代码精细生成。
- **BGM Lyric & Beat-Driven Transitions:** 分镜的切换与转场时机必须紧扣 BGM 的歌词乐句或鼓点节拍，在乐句换气或重拍处触发转场与镜头冲击。
- **3-Tone Cel Shading (Standardized via `src/engine/cel.ts`):** Every character limb, costume layer, and foreground prop MUST be drawn through `cel()` + `tone(base, scene.theme.rimLight)`:
  1. Base fill
  2. Clipped directional cel shadow plane (`-0.28` to `-0.5` darker)
  3. Thin directional rim highlight (`2-3px` stroke in scene `rimLight` hue) + crisp dark comic outline (`#07080d`, `2-3.5px`)
- **Character Rig Standard (Reference: `src/engine/rigs/alva.ts`, `luca.ts`, `hermitCast.ts`):**
  - 8-head jointed anatomy built with `limbPath()` + `limbEnd()` (separate upper/lower limbs, torso lean, head tilt, breathing cycle, grounded ellipse shadow).
  - Multi-variant story arcs per character (e.g. `scholar` → `hermit`, `apprentice` → `prisoner` → `injured`) and rich pose tables (`idle`, `walk`, `run`, `accuse`, `reachOut`, `kneel`, `fallen`, `castCharge`, etc.) with in-hand storytelling props.
  - Smooth actor displacement using `x`/`endX` and `y`/`endY` for approaches, chases, knockbacks, and departures.
- **Scene & World Architecture Standard (Reference: `src/engine/hermitWorld.ts`):**
  - Multi-layer depth: procedural wall/sky backdrop (brick, stone blocks, stained-glass gothic arches, storm clouds) → midground hero landmarks & storytelling props (e.g. Tesla coil, formula chalkboard, headline billboard, animated courtroom gavel, gallows, chalk-drawn cell wall, blueprint schematic) → perspective-lined floor (wood planks, cobblestones, stone tiles with puddle reflections) → animated silhouette crowd layers (`crowd()`) → volumetric light shafts, flickering gas lamps, and additive (`globalCompositeOperation = 'lighter'`) multi-pass glow/lightning/charge VFX.
  - Interactive VFX should read live interpolated actor positions (`actorAt`) so energy links/auras stay locked to moving characters.
- **Shot Grammar & Pacing Template (Reference: `stories/idv-hermit-prisoner-bgm.json`):**
  - **Prologue 4-Shot Flash Montage** (~1.1s / 34–37f per shot): rapid `whiteFlash` cuts across 4 iconic visual hooks, ending with a `slashCut` title reveal.
  - **Main Story Beats** (~4s / 117–126f per shot): alternate shot scales and compositions every cut — wide establishing pan (`startOffsetX` → `endOffsetX`), tight facial/upper-body push-in (`startScale: 1.18–1.25` → `1.34–1.46`, `offsetY: 40–120`), high/low elevation confrontation, symmetric split framing, and impact bursts (`handheldShake: 3–8`, `shakeAtFrame` + `shakeIntensity: 10–18` paired with `subtitle.impactFrame`).
  - **Epilogue Emotional Slowdown** (~7.5–8s / 225–246f per shot): use `subtitles` array with 2 timed cues per shot, warm-to-cold memory callbacks, slow parting movement, and a comment-hook ending.
- **Accent Families:**
  - Fel Green: `#39ff14`, `#00ffa3`
  - Frost / Electric Cyan: `#4fd8ff`, `#a8ecff`
  - Holy / Gaslamp Gold: `#ffd15c`, `#fff2b2`
  - Void / Cult Purple: `#a855f7`, `#d8b4fe`
  - Ember / Blast Orange-Red: `#ff6a1a`, `#ef4444`
- **Deterministic Physics:** Pre-seed all particles, lightning bolts (`boltPath`), crowds, and shatter fragments via `mulberry32(seed)`.
- **Series Poster Cover Standard (Mandatory After Every Video — Reference: `src/compositions/PosterCover.tsx`):**
  - Always export both **4:3** (`1440x1080`, `Cover4x3`) and **3:4** (`1080x1440`, `Cover3x4`) PNG covers via `npx remotion still` to `out/covers/<slug>-poster-4x3.png` and `out/covers/<slug>-poster-3x4.png`.
  - **Top-Center 3-Tier Typography Stack** over a dark top fade (`rgba(5,6,11,0.92)` → transparent):
    1. Small crimson pill badge (`#c81e1e`, white bold sans, e.g. `第五人格`)
    2. Large bold serif main title (white-to-warm-gold vertical gradient, heavy dark shadow, e.g. `隐士·囚徒`)
    3. Subtle quote subtitle underneath in muted gold serif with corner brackets (e.g. `「公式能推演宇宙，却推演不出人情。」`)
  - **Visual Composition:** Deep dark atmospheric sky (`#07080e` → `#1a1529`), a large glowing circular moon/sunburst halo centered behind the hero's head & shoulders, dark landmark/spire silhouette along the lower horizon, floating spark motes, and the **actual video protagonist rig(s)** rendered at large half-body portrait scale (`~1.78` for 4:3, `~2.15` for 3:4) with signature connecting VFX so the cover matches the video 100%.
