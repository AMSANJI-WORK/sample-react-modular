import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("smoke replay, table, interruption and keyboard", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Pause").click();
  await expect(page.getByText("Paused", { exact: false })).toBeVisible();
  await button("Reset replay").click();
  await button("Pause").click();
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE)
    await page.screenshot({ path: "docs/terminal.png", fullPage: true });
  await button("Play").click();
  await button("Disconnect").click();
  await expect(page.getByRole("status")).toContainText("Stale");
  await expect(page.getByRole("status")).toContainText("Streaming");
  await button("Table").click();
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByRole("button", { name: /ETH Ethereum/ }).press("Enter");
  await expect(page.locator("h1")).toHaveText(/ETH/);
  await button("Manage watchlist").click();
  await button("Watch DOT").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator(".watch")).toContainText("Polkadot");
});
test("late response cannot replace selected symbol", async ({ page }) => {
  await page.route("**/api/history?symbol=BTC*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto("/");
  await page.locator(".watch button").nth(1).click();
  await expect(page.locator("h1")).toContainText("ETH");
  await page.waitForTimeout(1100);
  await expect(page.locator(".quoteValue")).toContainText("3,5");
  await page.getByRole("button", { name: "Price alert" }).click();
  await page.locator("input[name=price]").fill("3521.83");
  await page.getByText("Set alert").click();
  await expect(page.locator(".notice")).toBeVisible();
});
test("viewports and themes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 880 });
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        await page.locator(".tools button").last().click();
      }
      await page.locator(".tools button").first().click();
    }
  }
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});
