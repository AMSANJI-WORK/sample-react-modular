import type { Candle } from "../../schemas";
export type Replay = {
  seq: number;
  bars: Candle[];
  status: "playing" | "paused" | "stale";
  threshold?: number;
  hit?: number;
  gap?: number;
};
export function initialState(bars: Candle[]): Replay {
  return { status: "playing", seq: 0, bars: bars.slice(-160) };
}
