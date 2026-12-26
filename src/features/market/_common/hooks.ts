import { useEffect, useReducer, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "../../../lib/api/client";
import { type Asset, subscribe, sampleTick, assets } from "./feed";
import { type Candle, historySchema, tick } from "./schemas";
import { initialState } from "./ReplayPanel/state/ReplayPanel.initialState";
import { reduce } from "./ReplayPanel/state/ReplayPanel.reducer";
export function useHistory(symbol: string, minutes: number) {
  return useQuery({
    queryKey: ["history", symbol, minutes],
    queryFn: ({ signal }) =>
      get(
        "/api/history?symbol=" + symbol + "&minutes=" + minutes,
        historySchema,
        signal,
      ),
    enabled: !!symbol,
    staleTime: 60000,
    gcTime: 30000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
export function useReplay(
  asset: Asset,
  minutes: number,
  history: Candle[],
  speed: number,
) {
  const [state, dispatch] = useReducer(reduce, history, initialState);
  const sequence = useRef(0);
  useEffect(() => {
    sequence.current = state.seq;
  }, [state.seq]);
  useEffect(() => {
    if (state.status !== "playing") return;
    return subscribe(asset, minutes, sequence.current, speed, (raw) => {
      const parsed = tick.safeParse(raw);
      if (parsed.success)
        dispatch({ type: "tick", tick: parsed.data, minutes });
      else dispatch({ type: "disconnect" });
    });
  }, [asset, minutes, state.status, speed]);
  useEffect(() => {
    if (state.status !== "stale" || !state.gap) return;
    // The deterministic feed can reconstruct a missing range without network access.
    const timer = setTimeout(
      () =>
        dispatch({
          type: "snapshot",
          minutes,
          ticks: Array.from(
            { length: (state.gap ?? 0) - state.seq },
            (_, index) => sampleTick(asset, state.seq + index + 1, minutes),
          ),
        }),
      1800,
    );
    return () => clearTimeout(timer);
  }, [asset, minutes, state.status, state.gap, state.seq]);
  return { state, dispatch };
}
export function useWatchlist() {
  const [error, setError] = useState(false);
  const [ids, setIds] = useState<number[]>(() => {
    try {
      const data: unknown = JSON.parse(
        localStorage.getItem("pulse.pairs") ?? "null",
      );
      if (
        Array.isArray(data) &&
        data.every((i) => Number.isInteger(i) && assets[i])
      )
        return [...new Set<number>(data)];
    } catch {
      /* Storage may be disabled. */
    }
    return [0, 1, 2, 3, 4, 5, 6, 7];
  });
  function toggle(id: number) {
    const next = ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
    try {
      localStorage.setItem("pulse.pairs", JSON.stringify(next));
      setIds(next);
      setError(false);
    } catch {
      setError(true);
    }
  }
  return { ids, toggle, error };
}
