import type { Asset } from "../feed";
import type { Candle } from "../schemas";
export type PanelProps = {
  asset: Asset;
  minutes: number;
  fa: boolean;
  history: Candle[];
  change: (n: number) => void;
  reset: () => void;
};
