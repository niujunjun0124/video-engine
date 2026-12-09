# Epic Vector Video Engine (Remotion + HTML5 Canvas)

一套可复用的**数据驱动 2D 赛璐璐矢量史诗视频引擎**（16:9 `1920×1080` @ `30fps`），专为在本地 **Antigravity** 中通过修改 JSON 分镜和扩展角色 Rig 批量生成游戏背景、人物传记、历史科普视频而设计。

## 目录结构

```text
epic-vector-video-engine/
├── .agent/skills/epic-vector-video/   # Antigravity 技能规范与视觉契约（开箱即用）
├── stories/                           # 分镜脚本目录（每个 JSON 对应一条成片）
│   ├── wow-illidan-10s.json           # 完整 10 秒 4 幕示例（伊利丹）
│   └── template-story.json            # 新视频空白模板
├── scripts/
│   └── batch-render.mjs               # 一键遍历 stories/*.json 批量渲染 MP4
└── src/
    ├── index.ts                       # Remotion 入口
    ├── Root.tsx                       # 动态读取 JSON 时长与分辨率
    ├── types/storyboard.ts            # 分镜 TypeScript 类型定义
    ├── compositions/
    │   └── EpicVectorVideo.tsx        # Remotion Canvas 渲染组件
    └── engine/
        ├── math.ts                    # 确定性随机 (Mulberry32)、缓动与震动
        ├── vfx.ts                     # 可复用特效库（法阵、铁链、碎裂、火花、飞雪、火盆等）
        ├── overlays.ts                # 右上角章节徽标 & 衬线体高亮字幕
        ├── renderFrame.ts             # 逐帧主渲染管线
        └── rigs/                      # 角色分件骨架库（8头身三阶赛璐璐精绘）
            ├── index.ts               # 角色注册表
            ├── illidan.ts
            ├── maiev.ts
            ├── arthas.ts
            ├── xera.ts
            └── templateHero.ts        # 新增角色模板
```

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动 Remotion Studio 实时逐帧预览
npm run dev

# 3. 单独渲染示例视频（输出到 out/wow-illidan-10s.mp4）
npm run render:demo

# 4. 批量渲染 stories/ 下所有 JSON（自动跳过 template-story.json）
npm run batch
```

## 在 Antigravity 中开发新视频的工作流

该项目已内置 `.agent/skills/epic-vector-video/` 规范文件，在 Antigravity 中打开此文件夹后，直接对 Agent 提需求即可：

1. **新增角色 Rig**：让 Agent 参考 `src/engine/rigs/templateHero.ts` 与 `.agent/skills/epic-vector-video/references/visual-spec.md`，在 `src/engine/rigs/` 下新增角色并在 `rigs/index.ts` 注册。
2. **编写新分镜 JSON**：复制 `stories/template-story.json` 为 `stories/my-video.json`，填入章节、色板、镜头推拉、角色列表、VFX 与字幕。
3. **预览与批量导出**：在 `npm run dev` 中检查画面与卡点，确认无误后执行 `npm run batch` 批量导出 1080p MP4。

## 配音与 BGM 接入

在分镜 JSON 的 `audio.bgmPath` 中填入放在 `public/` 目录下的音频路径（例如 `audio/epic-bgm.mp3`），`EpicVectorVideo.tsx` 会自动通过 Remotion `<Audio>` 挂载并混流进最终 MP4。
