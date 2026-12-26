import { expect, test } from "@playwright/test";

test("one live feed after route changes, 60 second replay profile", async ({
  page,
}) => {
  test.setTimeout(110000);
  await page.addInitScript(() => {
    const browserWindow: Window = window;
    const active = new Set<number>();
    const start = browserWindow.setInterval.bind(window);
    const cancel = browserWindow.clearInterval.bind(window);
    browserWindow.setInterval = (
      callback: TimerHandler,
      delay?: number,
      ...args: unknown[]
    ) => {
      const id = start(callback, delay, ...args);
      if (delay === 100 || delay === 50) active.add(id);
      return id;
    };
    browserWindow.clearInterval = (id?: number) => {
      if (id !== undefined) active.delete(id);
      cancel(id);
    };
    Object.defineProperty(window, "activeReplayTimers", {
      get: () => active.size,
    });
  });
  await page.goto("/?symbol=BTC&interval=60");
  for (const symbol of ["ETH", "SOL", "BTC", "ETH", "BTC"]) {
    await page.getByRole("button", { name: new RegExp(symbol + " ") }).click();
    await expect(page.locator("h1")).toContainText(symbol);
  }
  await page.getByRole("button", { name: "2×", exact: true }).click();
  const count = () =>
    page.evaluate(() => Reflect.get(window, "activeReplayTimers") as number);
  await expect.poll(count).toBe(1);
  const result = await page.evaluate(async () => {
    const seq = () =>
      Number(
        document
          .querySelector(".meta span:last-child")
          ?.textContent?.split(" ")[1],
      );
    const initial = seq(),
      start = performance.now();
    const tasks: number[] = [];
    const observer = new PerformanceObserver((entries) =>
      tasks.push(...entries.getEntries().map((e) => e.duration)),
    );
    observer.observe({ type: "longtask" });
    await new Promise((resolve) => setTimeout(resolve, 60000));
    observer.disconnect();
    return {
      elapsedMs: Math.round(performance.now() - start),
      ticks: seq() - initial,
      longTasks: tasks.length,
      maxLongTaskMs: Math.max(0, ...tasks),
    };
  });
  console.log(JSON.stringify(result));
  expect(result.ticks).toBeGreaterThan(0);
  expect(await count()).toBe(1);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect.poll(count).toBe(0);
});
