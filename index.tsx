#!/usr/bin/env node
import { Box, Static, Text, render, useApp, useInput, useStdout } from "ink";
import { type FC, useEffect, useMemo, useRef, useState } from "react";

// Ink 路径 A1：wasOverflowing — 上一帧 dynamic 高度 > stdout.rows 时，每帧 clearTerminal
const STATIC_MARKER =
  "▓▓▓ STATIC ▓▓▓ 绿行若每帧闪 = clearTerminal(A1 wasOverflowing)";
const HEADER_LINE_COUNT = 3; // marginTop + 标题 + 状态行
const TICK_INTERVAL_MS = 100;
const MIN_LINE_COUNT = 0;

const App: FC = () => {
  const { exit } = useApp();
  const { stdout } = useStdout();
  const rows = stdout?.rows ?? 24;
  const wasOverflowingRef = useRef(false);

  const [lineCount, setLineCount] = useState(1);
  const [tick, setTick] = useState(0);

  const outputHeight = lineCount + HEADER_LINE_COUNT;
  const isOverflowing = outputHeight > rows;
  const overflowLineCount = Math.max(MIN_LINE_COUNT, rows - HEADER_LINE_COUNT + 1);

  const dynamicLines = useMemo(() => {
    return Array.from({ length: lineCount }, (_, index) => {
      return `dynamic ${String(index + 1).padStart(3, "0")} / ${lineCount} | rows=${rows} | tick=${tick}`;
    });
  }, [lineCount, rows, tick]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((value) => value + 1);
    }, TICK_INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isOverflowing === wasOverflowingRef.current) {
      return;
    }

    wasOverflowingRef.current = isOverflowing;

    if (isOverflowing) {
      process.stderr.write(
        `[A1] overflow: outputHeight≈${outputHeight} > rows=${rows}\n`,
      );
      return;
    }

    process.stderr.write(
      `[A1] under viewport: outputHeight≈${outputHeight} <= rows=${rows}\n`,
    );
  }, [isOverflowing, outputHeight, rows]);

  useInput((input, key) => {
    if (input === "q") {
      exit();
      return;
    }

    if (key.upArrow) {
      setLineCount((value) => Math.max(MIN_LINE_COUNT, value - 1));
      return;
    }

    if (key.downArrow) {
      setLineCount((value) => value + 1);
    }
  });

  return (
    <Box flexDirection="column">
      <Static items={[STATIC_MARKER]}>
        {(item) => (
          <Text bold color="green">
            {item}
          </Text>
        )}
      </Static>

      <Box flexDirection="column" marginTop={1}>
        <Text bold>Ink A1 · ↑↓ 调行数 · tick 全程变</Text>
        <Text dimColor>
          {lineCount} 行 · outputHeight≈{outputHeight} / rows={rows} · 超屏阈值≈
          {overflowLineCount} 行 · tick={tick} · {isOverflowing ? "已超屏" : "未超屏"} |
          ↑↓ 调行 q 退出
        </Text>
        {dynamicLines.map((line, index) => (
          <Text key={index}>{line}</Text>
        ))}
      </Box>
    </Box>
  );
};

render(<App />);
