# 001 · Reconstruct the feed locally

A reviewer needs to reproduce a stale quote without relying on a vendor. Use one deterministic generator for historical candles and replay steps. Bind remote results to the chosen symbol and interval. Keep the saved watchlist separate from the playback clock.

The simulator makes disconnect and retry scenarios repeatable. Real exchange sequence gaps, clock skew and backpressure require separate integration tests.
