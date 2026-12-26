import { defineConfig, type ViteDevServer, type PreviewServer } from "vite";
import react from "@vitejs/plugin-react";
import { assets, history } from "./src/features/market/_common/feed";
function mock(server: ViteDevServer | PreviewServer) {
  server.middlewares.use("/api/history", (req, res) => {
    const params = new URL(req.url ?? "/", "http://localhost").searchParams;
    const asset = assets.find((a) => a.symbol === params.get("symbol"));
    const interval = Number(params.get("minutes"));
    const valid = asset && [1, 5, 15, 60].includes(interval);
    res.setHeader("content-type", "application/json");
    res.setHeader("cache-control", "no-store");
    res.statusCode = valid ? 200 : 400;
    res.end(
      JSON.stringify({
        statusCode: res.statusCode,
        success: !!valid,
        message: null,
        errors: valid
          ? null
          : [{ code: "BAD_PAIR", message: "Unknown market" }],
        data: valid ? history(asset, interval) : null,
      }),
    );
  });
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: "fixture-history",
      configureServer: mock,
      configurePreviewServer: mock,
    },
  ],
});
