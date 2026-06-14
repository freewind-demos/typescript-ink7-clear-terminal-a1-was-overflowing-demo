# typescript-ink7-clear-terminal-a1-was-overflowing-demo

## 简介

精准触发 Ink 7 **路径 A1**：`wasOverflowing`（上一帧 dynamic 高度 `> stdout.rows`）→ `ansiEscapes.clearTerminal + fullStaticOutput + output`。

## 快速开始

### 环境要求

- Node.js 18+
- pnpm
- 真实 TTY（勿 pipe）

### 运行

```bash
pnpm install
pnpm start
```

启动后 `tick` **从第一帧起每 100ms 递增**。用 **↑ / ↓** 手动增减 dynamic 行数（↑ 少一行，↓ 多一行），在 `outputHeight ≈ rows` 边界来回切换，观察 Static 行为变化。

按 `q` 退出。

## 如何判断 Static 是否被刷新

1. **Command A 全选**或鼠标拖选绿色 STATIC 行，保持选区
2. 用 **↑ / ↓** 调整 dynamic 行数，在超屏边界来回切
3. **选区消失** → Static 区被重写（本 demo：`clearTerminal` 整屏重放）
4. **选区保留** → Static 区未重写

**本 demo 预期**：未超屏时选区较稳；**超屏后**（持续 `wasOverflowing`）选区会反复消失。可对着状态栏「超屏阈值≈N 行」在 N−1 / N / N+1 间微调。

## 注意事项

- Static 行用绿色 `▓▓▓ STATIC ▓▓▓` 标记
- `outputHeight` 含标题区约 3 行 + dynamic 行数（Static 本身不计入）
- `↑` 减一行，`↓` 加一行；状态栏显示「超屏阈值≈N 行」（`outputHeight > rows` 时超屏）
- 穿越边界时 stderr 打印 `[A1] overflow` / `[A1] under viewport`
- 源码依据：`ink/build/ink.js` → `shouldClearTerminalForFrame` 条件 `wasOverflowing`

## 教程

Ink 在 interactive 模式下，dynamic 树高度超过终端行数后，**只要上一帧仍超屏，下一帧继续 clearTerminal**，Static 缓冲 `fullStaticOutput` 会被整屏重放，所以 Static 区也会闪。

本 demo：tick 全程变 + **↑↓ 手动调行数**，在 overflow 边界观察 Static 是否被 `clearTerminal` 重放。
