import { useState, useRef } from "react";
import {
  ChartCandlestick,
  ChartSpline,
  Pause,
  Play,
  RotateCcw,
  Unplug,
  BellPlus,
  Table2,
  X,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import type { PanelProps } from "./ReplayPanel.types";
import { Chart, price, time } from "../Chart";
import { useReplay } from "../hooks";
import { intervals } from "../schemas";
export function ReplayPanel({
  asset,
  minutes,
  history,
  fa,
  change,
  reset,
}: PanelProps) {
  const [speed, setSpeed] = useState(1);
  const { state, dispatch } = useReplay(asset, minutes, history, speed);
  const [mode, setMode] = useState("candles");
  const modal = useRef<HTMLDialogElement>(null);
  const last = state.bars.at(-1)!;
  const diff = ((last.close / asset.base) * (1 + asset.change / 100) - 1) * 100;
  const playing = state.status === "playing",
    stale = state.status === "stale";
  const t = (en: string, ir: string) => (fa ? ir : en);
  return (
    <section className="panel">
      <div className="quote">
        <div className="pair">
          <span className="coin large" style={{ background: asset.color }}>
            {asset.mark}
          </span>
          <div>
            <h1>
              {asset.symbol}
              <em> / USD</em>
            </h1>
            <small>{asset.name}</small>
          </div>
        </div>
        <div className="quoteValue">
          <strong dir="ltr">${price(last.close)}</strong>
          <span dir="ltr" className={diff >= 0 ? "up" : "down"}>
            {diff >= 0 ? <ArrowUpRight /> : <ArrowDownRight />}
            {Math.abs(diff).toFixed(2)}%
          </span>
        </div>
        <button
          className="outline add"
          onClick={() => modal.current?.showModal()}
          aria-label={t("Price alert", "هشدار قیمت")}
        >
          <BellPlus />
          <span>{t("Price alert", "هشدار قیمت")}</span>
        </button>
      </div>
      <div className="toolbar">
        <div className="group" dir="ltr">
          {intervals.map((i) => (
            <button
              key={i}
              aria-pressed={i === minutes}
              onClick={() => change(i)}
            >
              {i === 60 ? "1h" : i + "m"}
            </button>
          ))}
        </div>
        <div className="group">
          {(
            [
              [ChartCandlestick, "candles", t("Candles", "کندل")],
              [ChartSpline, "line", t("Line", "خطی")],
              [Table2, "table", t("Table", "جدول")],
            ] as const
          ).map(([Icon, key, name]) => (
            <button
              key={key}
              aria-pressed={key === mode}
              title={name}
              aria-label={name}
              onClick={() => setMode(key)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      {(state.hit || state.threshold) && (
        <div className="notice" role="status">
          {state.hit
            ? t("Alert triggered", "هشدار فعال شد")
            : t("Watching", "قیمت هدف")}{" "}
          <bdi>${price(state.hit ?? state.threshold!)}</bdi>
          <button
            aria-label={t("Dismiss", "بستن")}
            onClick={() => dispatch({ type: "dismiss" })}
          >
            <X />
          </button>
        </div>
      )}
      {mode === "table" ? (
        <div className="data" dir="ltr">
          <table>
            <thead>
              <tr>
                {["UTC", "Open", "High", "Low", "Close", "Vol"].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.bars
                .slice()
                .reverse()
                .map((c) => (
                  <tr key={c.time}>
                    <td>{time(c.time, true)}</td>
                    {[c.open, c.high, c.low, c.close].map((n, i) => (
                      <td key={i}>{price(n)}</td>
                    ))}
                    <td>{c.volume}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Chart fa={fa} bars={state.bars} line={mode === "line"} />
      )}
      <div className="transport">
        <button
          className="play"
          disabled={stale}
          aria-label={playing ? t("Pause", "توقف") : t("Play", "پخش")}
          onClick={() => dispatch({ type: "toggle" })}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button aria-label={t("Reset replay", "بازنشانی")} onClick={reset}>
          <RotateCcw />
        </button>
        <div className="clock">
          <b dir="ltr">{new Date(last.time).toISOString().slice(11, 16)} UTC</b>
          <small>
            {new Date(last.time).toLocaleDateString(
              fa ? "fa-IR-u-ca-gregory" : "en-GB",
              {
                timeZone: "UTC",
                day: "2-digit",
                month: "short",
                year: "numeric",
              },
            )}
          </small>
        </div>
        <div className="rate" dir="ltr">
          {[0.5, 1, 2].map((n) => (
            <button
              key={n}
              aria-pressed={speed === n}
              onClick={() => setSpeed(n)}
            >
              {n}×
            </button>
          ))}
        </div>
        <button
          className="disconnect"
          title={t("Simulate interruption", "شبیه‌سازی قطعی")}
          disabled={stale}
          aria-label={t("Disconnect", "قطع اتصال")}
          onClick={() => dispatch({ type: "disconnect" })}
        >
          <Unplug />
          <span>{t("Disconnect", "قطع اتصال")}</span>
        </button>
      </div>
      <div className="meta">
        <span role="status" className={stale ? "down" : playing ? "up" : ""}>
          ●{" "}
          {stale
            ? t("Stale · recovering snapshot", "در حال بازیابی")
            : playing
              ? t("Streaming", "در حال پخش")
              : t("Paused", "متوقف")}
        </span>
        <span>
          {playing ? 10 * speed : 0} {t("ticks/s", "تیک در ثانیه")}
        </span>
        <span dir="ltr">SEQ {String(state.seq).padStart(6, "0")}</span>
      </div>
      <dialog ref={modal} aria-labelledby="alert-title">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            dispatch({
              type: "alert",
              price: Number(new FormData(event.currentTarget).get("price")),
            });
            modal.current?.close();
          }}
        >
          <div className="spread">
            <h2 id="alert-title">
              {t("Price alert", "هشدار قیمت")} · {asset.symbol}
            </h2>
            <button
              aria-label={t("Close", "بستن")}
              type="button"
              onClick={() => modal.current?.close()}
            >
              <X />
            </button>
          </div>
          <label>
            {t(
              "Notify once when price crosses (USD)",
              "هشدار یک‌بار در عبور از قیمت دلار",
            )}
            <input
              type="number"
              dir="ltr"
              name="price"
              step="any"
              min="0.00001"
              required
              defaultValue={asset.base}
            />
          </label>
          <button className="cta">{t("Set alert", "ثبت هشدار")}</button>
        </form>
      </dialog>
    </section>
  );
}
