# 小丑牌（Kapai）

Balatro 风格的扑克 + 小丑牌组合游戏，基于 React + TypeScript + Vite 构建。

完整玩法循环：选牌 → 出牌 → 触发 Joker → 计分 → 通关 → 进商店 → 买卡变强 → 打下一关。

## 安装与运行

```bash
cd balatro
npm install
npm run dev
```

浏览器打开 `http://localhost:5173` 即可游玩。

## 构建

```bash
cd balatro
npm run build
```

产物输出到 `balatro/dist/`。

## 项目结构

```
kapai/
├── balatro/                  # 游戏主体（React + TS + Vite）
│   ├── src/
│   │   ├── components/       # UI 组件（Sidebar、JokerArea、PlayArea、HandArea 等）
│   │   ├── game/             # 游戏逻辑（牌型识别、计分、AI、Joker 效果）
│   │   ├── hooks/            # React hooks（设置持久化等）
│   │   ├── App.tsx           # 主状态机 + 布局
│   │   └── types.ts          # 全局类型定义
│   └── public/               # 静态资源（卡背图片等）
├── .claude/                  # Claude Code 配置（agents + skills）
├── 01-第1轮-PRD-*.html       # 产品需求文档
└── 01-第1轮-DESIGN-*.html    # 设计规范文档
```

## 玩法说明

- 每关 4 手机会，3 次弃牌，目标分依次为 300 / 500 / 800
- 出牌后触发 Joker 加成，最终得分 = chips × mult
- 通关进商店，从 6 张候选 Joker 中随机购买增强能力
- 支持 AI 自动出牌（本地启发式枚举最优组合）
