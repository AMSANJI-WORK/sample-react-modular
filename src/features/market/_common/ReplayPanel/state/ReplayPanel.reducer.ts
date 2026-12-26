import type { Replay } from "./ReplayPanel.initialState";
import type { Action } from "./ReplayPanel.actions";
import type { Tick, Candle } from "../../schemas";
function append(state: Replay, t: Tick, minutes: number): Replay {
  const time = Math.floor(t.time / (minutes * 60000)) * minutes * 60000;
  const prev = state.bars.at(-1);
  const bar: Candle =
    prev?.time === time
      ? {
          ...prev,
          high: Math.max(prev.high, t.price),
          low: Math.min(prev.low, t.price),
          close: t.price,
          volume: prev.volume + t.size,
        }
      : {
          time,
          open: t.price,
          close: t.price,
          low: t.price,
          high: t.price,
          volume: t.size,
        };
  const bars = state.bars.slice(
    prev?.time === time ? -160 : -159,
    prev?.time === time ? -1 : undefined,
  );
  const alert = state.threshold;
  const crossed =
    alert !== undefined &&
    prev !== undefined &&
    ((prev.close < alert && t.price >= alert) ||
      (prev.close > alert && t.price <= alert));
  return {
    ...state,
    seq: t.seq,
    bars: [...bars, bar],
    threshold: crossed ? undefined : alert,
    hit: crossed ? alert : state.hit,
  };
}
export function reduce(state: Replay, action: Action): Replay {
  switch (action.type) {
    case "tick":
      if (state.status !== "playing" || action.tick.seq <= state.seq)
        return state;
      if (action.tick.seq !== state.seq + 1)
        return { ...state, status: "stale", gap: action.tick.seq };
      return append(state, action.tick, action.minutes);
    case "snapshot": {
      if (state.status !== "stale") return state;
      let next = state;
      for (const t of action.ticks) {
        if (t.seq !== next.seq + 1) return state;
        next = append(next, t, action.minutes);
      }
      if (next.seq < (state.gap ?? state.seq + 1)) return state;
      return { ...next, status: "playing", gap: undefined };
    }
    case "toggle":
      return state.status === "stale"
        ? state
        : {
            ...state,
            status: state.status === "paused" ? "playing" : "paused",
          };
    case "disconnect":
      return { ...state, status: "stale", gap: state.seq + 2 };
    case "alert":
      return { ...state, threshold: action.price, hit: undefined };
    case "dismiss":
      return { ...state, hit: undefined, threshold: undefined };
  }
}
