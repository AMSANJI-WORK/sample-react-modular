import type { Candle, Tick } from "./schemas";
const pairs = [
  ["BTC", "Bitcoin", 67428.52, 2.38, "#ff9b24", "₿"],
  ["ETH", "Ethereum", 3521.83, 1.52, "#687ffc", "♦"],
  ["SOL", "Solana", 148.26, -1.34, "#8163f9", "≋"],
  ["BNB", "BNB", 592.04, 0.87, "#e4ad1b", "❖"],
  ["XRP", "XRP", 0.5324, -2.14, "#6e768a", "X"],
  ["ADA", "Cardano", 0.4492, 3.28, "#2978e9", "✣"],
  ["AVAX", "Avalanche", 36.72, -0.73, "#ec5059", "▲"],
  ["LINK", "Chainlink", 15.28, 1.07, "#4265ea", "⬡"],
  ["DOT", "Polkadot", 6.47, 2.06, "#e13f82", "●"],
  ["DOGE", "Dogecoin", 0.142, 1.08, "#b99635", "Ð"],
] as const;
export const assets = Array.from({ length: 100 }, (_, i) => {
  const row = pairs[i];
  return {
    symbol: row?.[0] ?? "SIM" + i,
    name: row?.[1] ?? "Simulated " + i,
    base: row?.[2] ?? i * 3.4,
    change: row?.[3] ?? ((i % 11) - 5) * 0.47,
    color: row?.[4] ?? "#566882",
    mark: row?.[5] ?? "S",
    id: i,
  };
});
export type Asset = (typeof assets)[number];
export const end = Date.UTC(2026, 0, 1, 16, 0);
function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function history(asset: Asset, minutes: number) {
  const rand = random(892 + asset.id * 31 + minutes);
  let close = asset.base;
  const bars: Candle[] = [];
  for (let i = 0; i < 10000; i++) {
    const drift =
      (i < 120 ? 0.00026 : 0) + 0.00072 * Math.sin(i / 5 + asset.id);
    const open = close - asset.base * ((rand() - 0.5) * 0.004 + drift);
    const high = Math.max(open, close) + asset.base * rand() * 0.0016;
    const low = Math.min(open, close) - asset.base * rand() * 0.0016;
    bars.push({
      time: end - (i + 1) * minutes * 60000,
      open,
      close,
      high,
      low,
      volume: Math.round(
        20 + rand() ** 3 * 160 + (Math.abs(open - close) / asset.base) * 21000,
      ),
    });
    close = open;
  }
  return bars.reverse();
}
export function sampleTick(asset: Asset, seq: number, minutes: number): Tick {
  const wave = (x: number) =>
    Math.sin(x * 0.074) * 0.00055 +
    Math.sin(x * 0.017) * 0.0011 +
    Math.sin(x * 0.338) * 0.00022 +
    Math.sin(x * 0.002) * 0.005;
  return {
    seq,
    time: end + (seq - 1) * minutes * 500,
    price: asset.base * (1 + wave(seq)),
    size: 1 + (seq % 4),
  };
}
export function subscribe(
  asset: Asset,
  minutes: number,
  start: number,
  speed: number,
  emit: (tick: Tick) => void,
) {
  let seq = start;
  const timer = setInterval(
    () => emit(sampleTick(asset, ++seq, minutes)),
    100 / speed,
  );
  return () => clearInterval(timer);
}
