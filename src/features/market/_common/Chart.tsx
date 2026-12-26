import { useEffect, useRef, useState } from "react";
import type { Candle } from "./schemas";
export const price = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: n < 1 ? 4 : 2,
    maximumFractionDigits: n < 1 ? 4 : 2,
  });
export const time = (n: number, withDay = false) => {
  const iso = new Date(n).toISOString();
  return (withDay ? iso.slice(5, 10) + " " : "") + iso.slice(11, 16);
};
export function Chart({
  bars,
  line,
  fa,
}: {
  bars: Candle[];
  line: boolean;
  fa: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [hover, setHover] = useState<number>();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const count = Math.max(24, Math.min(96, Math.floor((width - 82) / 10)));
  const shown = bars.slice(-count);
  const latest = shown.at(-1)!;
  const spansDays = latest.time - shown[0]!.time >= 86400000;
  const focus = shown[hover ?? -1] ?? latest;
  const hi = Math.max(...shown.map((c) => c.high)),
    lo = Math.min(...shown.map((c) => c.low));
  const range = hi - lo || 1;
  const plot = Math.max(width - 75, 80);
  const step = plot / (count + 2);
  const x = (i: number) => (i + 0.5) * step;
  const y = (n: number) => 25 + ((hi - n) / range) * 236;
  const tone = (c: Candle) => (c.close >= c.open ? "var(--up)" : "var(--down)");
  const maxVol = Math.max(...shown.map((c) => c.volume), 1);
  return (
    <div dir="ltr" ref={ref} className="plot">
      <div className="ohlc">
        {(["open", "high", "low", "close"] as const).map((field) => (
          <span key={field}>
            {field.charAt(0).toUpperCase()}{" "}
            <b style={{ color: tone(focus) }}>{price(focus[field])}</b>
          </span>
        ))}
      </div>
      <svg
        role="img"
        aria-label={
          (fa ? "نمودار قیمت " : "Price chart, latest close ") +
          price(latest.close)
        }
        width="100%"
        height="374"
        viewBox={"0 0 " + width + " 374"}
        preserveAspectRatio="none"
        onPointerLeave={() => setHover(undefined)}
        onPointerMove={(e) =>
          setHover(
            Math.floor(
              (e.clientX - e.currentTarget.getBoundingClientRect().left) / step,
            ),
          )
        }
      >
        <defs>
          <linearGradient id="tint" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="var(--up)" stopOpacity=".25" />
            <stop offset="1" stopColor="var(--up)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <line
              stroke="var(--grid)"
              x2={plot}
              y1={25 + i * 47.2}
              y2={25 + i * 47.2}
            />
            <text x={width - 2} y={29 + i * 47.2} textAnchor="end">
              {price(hi - (i * range) / 5)}
            </text>
          </g>
        ))}
        {shown.map((c, i) => (
          <g key={c.time}>
            {i %
              Math.max(
                1,
                Math.ceil(
                  count /
                    (spansDays
                      ? Math.max(2, Math.floor(plot / 95))
                      : width > 500
                        ? 6
                        : 3),
                ),
              ) ===
              0 && (
              <>
                <line x1={x(i)} x2={x(i)} y2="343" stroke="var(--grid)" />
                <text x={x(i)} y="364">
                  {time(c.time, spansDays)}
                </text>
              </>
            )}
            {!line && (
              <g fill={tone(c)}>
                <line
                  x1={x(i)}
                  y1={y(c.high)}
                  x2={x(i)}
                  y2={y(c.low)}
                  stroke={tone(c)}
                />
                <rect
                  x={x(i) - step * 0.34}
                  y={y(Math.max(c.open, c.close))}
                  width={step * 0.68}
                  height={Math.max(1, Math.abs(y(c.open) - y(c.close)))}
                />
              </g>
            )}
            <rect
              x={x(i) - step * 0.35}
              width={step * 0.7}
              height={(c.volume / maxVol) * 50}
              y={343 - (c.volume / maxVol) * 50}
              fill={tone(c)}
              opacity=".46"
            />
          </g>
        ))}
        {line && (
          <>
            <polygon
              points={
                "0,280 " +
                shown.map((c, i) => x(i) + "," + y(c.close)).join(" ") +
                " " +
                x(count - 1) +
                ",280"
              }
              fill="url(#tint)"
            />
            <polyline
              fill="none"
              stroke="var(--up)"
              strokeWidth="2"
              points={shown.map((c, i) => x(i) + "," + y(c.close)).join(" ")}
            />
          </>
        )}
        <line
          x2={plot}
          y1={y(latest.close)}
          y2={y(latest.close)}
          stroke={tone(latest)}
          strokeDasharray="4 4"
        />
        <rect
          x={plot}
          y={y(latest.close) - 11}
          width="75"
          height="22"
          rx="4"
          fill={tone(latest)}
        />
        <text
          x={plot + 37.5}
          y={y(latest.close) + 4}
          textAnchor="middle"
          style={{ fill: "var(--bg)", fontWeight: 700 }}
        >
          {price(latest.close)}
        </text>
        {hover !== undefined && shown[hover] && (
          <>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y2="343"
              stroke="var(--muted)"
              strokeDasharray="4 3"
            />
            <circle
              cx={x(hover)}
              cy={y(focus.close)}
              r={4}
              fill="var(--text)"
            />
            <rect
              x={Math.min(plot - 66, Math.max(0, x(hover) - 33))}
              y="347"
              width="66"
              height="24"
              rx="4"
              fill="var(--text)"
            />
            <text
              x={Math.min(plot - 33, Math.max(33, x(hover)))}
              y="363"
              textAnchor="middle"
              style={{ fill: "var(--bg)" }}
            >
              {time(focus.time, spansDays)}
            </text>
          </>
        )}
        <text x="0" y="286">
          {fa ? "حجم" : "VOL"} {focus.volume}
        </text>
      </svg>
    </div>
  );
}
