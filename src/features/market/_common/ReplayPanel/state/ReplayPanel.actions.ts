import type { Tick } from "../../schemas";
export type Action =
  | { type: "tick"; tick: Tick; minutes: number }
  | { type: "toggle" | "disconnect" | "dismiss" }
  | { type: "snapshot"; ticks: Tick[]; minutes: number }
  | { type: "alert"; price: number };
