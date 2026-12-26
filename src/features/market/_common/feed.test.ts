import { it, expect, vi } from "vitest";
import { reduce } from "./ReplayPanel/state/ReplayPanel.reducer";
import { initialState } from "./ReplayPanel/state/ReplayPanel.initialState";
import { history, subscribe, assets } from "./feed";
import { tick } from "./schemas";
const item = (seq: number, price: number) => ({
  seq,
  price,
  size: 1,
  time: seq * 100,
});
const event = (seq: number, price: number) => ({
  type: "tick" as const,
  minutes: 1,
  tick: item(seq, price),
});
it("deduplicates ticks and calculates OHLC", () => {
  const state = [100, 103, 99].reduce(
    (s, n, i) => reduce(s, event(i + 1, n)),
    initialState([]),
  );
  expect(state.bars).toEqual([
    { time: 0, open: 100, high: 103, low: 99, close: 99, volume: 3 },
  ]);
  expect(reduce(state, event(3, 141))).toBe(state);
  expect(tick.safeParse(item(4, -1)).success).toBe(false);
});
it("resumes only after filling a gap and disarms a crossed alert", () => {
  const armed = reduce(reduce(initialState([]), event(1, 100)), {
    type: "alert",
    price: 101,
  });
  const stale = reduce(armed, event(3, 102));
  expect(stale.status).toBe("stale");
  expect(
    reduce(stale, { type: "snapshot", ticks: [item(3, 102)], minutes: 1 }),
  ).toBe(stale);
  const restored = reduce(stale, {
    type: "snapshot",
    ticks: [item(2, 101), item(3, 102)],
    minutes: 1,
  });
  expect(restored).toMatchObject({
    status: "playing",
    hit: 101,
    threshold: undefined,
    seq: 3,
  });
  expect(
    reduce(reduce(restored, { type: "dismiss" }), event(4, 99)).hit,
  ).toBeUndefined();
});
it("keeps a single timer at 20 ticks/s with a bounded 60-second run", () => {
  vi.useFakeTimers();
  try {
    const seed = history(assets[0]!, 5);
    expect(seed.length).toBe(10000);
    let replay = initialState(seed);
    const stop = subscribe(assets[0]!, 5, 0, 2, (t) => {
      replay = reduce(replay, { type: "tick", minutes: 5, tick: t });
    });
    vi.advanceTimersByTime(60000);
    expect(replay.seq).toBe(1200);
    expect(replay.bars).toHaveLength(160);
    stop();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
