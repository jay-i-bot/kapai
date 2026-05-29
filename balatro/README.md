# 小丑牌 · balatro

Balatro 风格扑克游戏，React + TypeScript + Vite + GSAP。

## 运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 玩法

1. 从 8 张手牌中选 1-5 张出牌，识别牌型
2. 得分 = (牌型基础筹码 + 出牌点数之和) × 牌型倍率，再经 Joker 加成
3. 4 手内达到目标分通关，进商店购买 Joker 增强能力
4. 3 关全部通关（目标分：300 / 500 / 800）即胜利
