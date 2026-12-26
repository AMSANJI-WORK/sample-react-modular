# Pulse · Market replay

Explore a synthetic market at a predictable speed. Pause a replay, compare candle intervals and set an alert without an exchange account.

![Pulse replay screen](docs/terminal.png)

## Run locally

Use Node 24 and pnpm 10.26.2. Run these commands from this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:5173. Pause the stream, switch from BTC to ETH, try Table and set a price alert. Use Disconnect to see stale prices while the feed recovers. Reset replay returns to the start. To forget the watchlist, clear the site's storage.

## Code tour

- [Deterministic candles](src/features/market/_common/feed.ts) provide local history for the Vite server and updates for the browser.
- [Market hooks](src/features/market/_common/hooks.ts) select the active series and separate data loading from rendering.
- [Panel reducer](src/features/market/_common/ReplayPanel/state/ReplayPanel.reducer.ts) groups interactive state transitions.
- [HTTP boundary](src/lib/api/client.ts) validates the response before the view uses it.

See the [replay decision](docs/adr/001-replay.md). The history endpoint lives in the Vite development and preview servers. Serving only the static dist directory requires a replacement endpoint.

## Verify

```sh
pnpm check
pnpm exec playwright install --with-deps chromium webkit
pnpm test:e2e
```

The check runs formatting, lint, Vitest, type checking and the production build. Playwright starts preview on port 5173. Stop the development server first. Tests cover a delayed history response, keyboard controls, layout and an automated accessibility scan.

All data is simulated. This sample cannot execute trades. No open-source license has been assigned.

The Chromium profile in `e2e/profile.spec.ts` runs the 2× feed for 60 seconds after five symbol switches. It checks timer cleanup and prints elapsed time, tick count and browser long tasks. Timing varies by machine.
