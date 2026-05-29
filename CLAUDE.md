# CLAUDE.md — 小丑牌（Kapai）项目上下文

## 项目定位

Balatro 风格扑克游戏的课程实战项目，按轮次迭代开发。第 1 轮实现核心循环（玩法 + 动效 + 设置 + AI 出牌），后续轮次依次加入配乐、自动化测试、Tauri 跨端打包、DeepSeek 真 LLM 接入。

## 目录约定

```
kapai/
├── balatro/                  # 游戏主体，所有代码改动都在这里
├── .claude/agents/           # 项目级 AI 子代理（fullstack-engineer / product-manager / ui-designer / qa-engineer）
├── .claude/skills/           # 项目级 slash skills（cc-init / cc-commit / cc-echo / cc-ship）
├── 01-第1轮-PRD-*.html       # PRD 文档（产品需求，不改代码）
├── 01-第1轮-DESIGN-*.html    # DESIGN 文档（设计规范，不改代码）
└── my-skills-backup/         # Skills 原始备份，不需要提交
```

## 常用命令

```bash
# 开发
cd balatro && npm run dev

# 构建（必须 0 error 0 warning）
cd balatro && npm run build

# 部署到 GitHub Pages
cd balatro && DEPLOY_TARGET=pages npm run build
```

## 技术栈

- React 19 + TypeScript + Vite
- GSAP（动画：飞牌 / 飞字 / 计分动画）
- 无后端、无 API Key、无数据库

## 核心文件速查

| 文件 | 职责 |
|------|------|
| `balatro/src/App.tsx` | 主状态机（playing / shop / won / lost）+ 整体布局 |
| `balatro/src/game/handEval.ts` | 牌型识别（9 种牌型） |
| `balatro/src/game/scoring.ts` | 计分公式 + Joker 效果链 |
| `balatro/src/game/ai.ts` | AI 枚举最优出牌组合 |
| `balatro/src/components/Sidebar.tsx` | 左侧 HUD 面板 |
| `balatro/src/components/PlayArea.tsx` | 出牌区 + 牌堆（absolute 定位） |
| `balatro/src/components/HandArea.tsx` | 手牌 + 操作按钮行 |
| `balatro/src/hooks/useSettings.ts` | 设置持久化（localStorage） |

## 翻车历史（必读，避免重蹈）

- 牌堆必须 `position: absolute` 挂在出牌区内，**不能** `position: fixed`
- 大盲注通关后直接进 `won`，**不能**再进商店
- 按钮中文用 Inter，**不能**用 Press Start 2P（会 fallback 到 monospace 渲染糊）
- main-area grid 用 `grid-template-rows: 230px 1fr 280px`，**不能**等分 `1fr 1fr 1fr`
- 出牌按钮 X = 选中数，弃牌按钮 X = 剩余弃牌数（**不能**写反）

## commit 规范

每轮 1 个 commit，格式：`feat: 第 N 轮 - 主题（vX.X.0）`
