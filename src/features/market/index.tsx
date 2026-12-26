import { useEffect, useRef, useState } from "react";
import { Star, Plus, ChevronRight, Search, X, Radio } from "lucide-react";
import { assets, history, type Asset } from "./_common/feed";
import { price } from "./_common/Chart";
import { useWatchlist, useHistory } from "./_common/hooks";
import { ReplayPanel } from "./_common/ReplayPanel";
import { intervals } from "./_common/schemas";
function locationState() {
  const p = new URLSearchParams(location.search);
  return {
    asset: assets.find((a) => a.symbol === p.get("symbol")) ?? assets[0]!,
    minutes: intervals.find((m) => m === Number(p.get("interval"))) ?? 5,
  };
}
function Spark({ asset }: { asset: Asset }) {
  const [points] = useState(() => {
    const values = history(asset, 5)
      .slice(-38)
      .map((b) => b.close);
    const low = Math.min(...values),
      range = Math.max(...values) - low;
    return values
      .map((n, i) => i * 2 + "," + (28 - ((n - low) / range) * 24))
      .join(" ");
  });
  return (
    <svg viewBox="0 0 76 32" width={68} height={32} aria-hidden="true">
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        points={points}
      />
    </svg>
  );
}
export function Market({ fa }: { fa: boolean }) {
  const [{ asset, minutes }, set] = useState(locationState);
  const [epoch, reset] = useState(0);
  const { data, isError, refetch } = useHistory(asset.symbol, minutes);
  const { ids, toggle, error } = useWatchlist();
  const [search, filter] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const t = (en: string, ir: string) => (fa ? ir : en);
  useEffect(() => {
    const read = () => set(locationState());
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function select(next: Asset, m: number) {
    if (next === asset && minutes === m) return;
    window.history.pushState(
      null,
      "",
      "?symbol=" + next.symbol + "&interval=" + m,
    );
    set(locationState());
  }
  function add() {
    filter("");
    modal.current?.showModal();
  }
  return (
    <main>
      <div className="title">
        <h2>{t("Market replay", "بازپخش بازار")}</h2>
        <span className="pill">
          <Radio />
          {t("Simulated feed", "دادهٔ شبیه‌سازی شده")}
        </span>
      </div>
      <div className="workspace">
        {isError ? (
          <section className="center">
            {t("Could not load market data", "خطا در دریافت داده‌ها")}
            <button className="cta" onClick={() => void refetch()}>
              {t("Retry", "تلاش مجدد")}
            </button>
          </section>
        ) : !data ? (
          <section className="center" role="status">
            {t("Loading candles…", "دریافت داده‌ها…")}
          </section>
        ) : (
          <ReplayPanel
            key={asset.symbol + ":" + minutes + ":" + epoch}
            history={data}
            asset={asset}
            minutes={minutes}
            fa={fa}
            change={(m) => select(asset, m)}
            reset={() => reset((n) => n + 1)}
          />
        )}
        <aside>
          <div className="spread">
            <h2>
              <Star className="accent" />
              {t("Watchlist", "دیده‌بان")}
            </h2>
            <button
              className="outline"
              aria-label={t("Manage watchlist", "ویرایش دیده‌بان")}
              onClick={add}
            >
              <Plus />
            </button>
          </div>
          <div className="spread labels">
            <small>{t("ASSET", "نماد")}</small>
            <small>{t("SEED PRICE / 24H", "قیمت شروع / ۲۴ ساعت")}</small>
          </div>
          <div className="watch">
            {ids.map((id) => {
              const a = assets[id]!;
              return (
                <button
                  key={id}
                  className={"row " + (a.change >= 0 ? "up" : "down")}
                  aria-pressed={a === asset}
                  onClick={() => select(a, minutes)}
                >
                  <span className="pair">
                    <span className="coin" style={{ background: a.color }}>
                      {a.mark}
                    </span>
                    <span>
                      <b>{a.symbol}</b>
                      <small>{a.name}</small>
                    </span>
                  </span>
                  <Spark asset={a} />
                  <span className="number" dir="ltr">
                    <b>{price(a.base)}</b>
                    <span>
                      {a.change > 0 ? "+" : ""}
                      {a.change.toFixed(2)}%
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <button className="browse" onClick={add}>
            <Search />
            {t("Browse all markets", "همه بازارها")} <ChevronRight />
          </button>
        </aside>
      </div>
      <dialog ref={modal} aria-labelledby="market-title">
        <div className="spread">
          <h2 id="market-title">{t("Markets", "بازارها")}</h2>
          <button
            aria-label={t("Close", "بستن")}
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <input
          aria-label={t("Search", "جستجو")}
          value={search}
          placeholder={t("Find symbol or name…", "جستجوی نام یا نماد")}
          onChange={(e) => filter(e.target.value)}
        />
        {error && (
          <p role="alert">
            {t(
              "Storage unavailable. Watchlist unchanged.",
              "ذخیره نشد. فهرست قبلی حفظ شد.",
            )}
          </p>
        )}
        <div className="results">
          {assets
            .filter((a) =>
              (a.symbol + " " + a.name)
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
            )
            .map((a) => (
              <div key={a.id}>
                <button
                  onClick={() => {
                    select(a, minutes);
                    modal.current?.close();
                  }}
                >
                  {a.symbol} <small>{a.name}</small>
                </button>
                <button
                  aria-label={t("Watch ", "دنبال کردن ") + a.symbol}
                  aria-pressed={ids.includes(a.id)}
                  onClick={() => toggle(a.id)}
                >
                  <Star fill={ids.includes(a.id) ? "currentColor" : "none"} />
                </button>
              </div>
            ))}
        </div>
      </dialog>
    </main>
  );
}
