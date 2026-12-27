import { test, expect, type Locator } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Confirm the ASCII canvas actually shows non-black pixels. */
async function canvasHasContent(canvas: Locator): Promise<boolean> {
  return canvas.evaluate((el) => {
    const c = el as HTMLCanvasElement;
    if (c.width === 0 || c.height === 0) return false;
    const ctx = c.getContext("2d");
    if (!ctx) return false;
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] > 24 || d[i + 1] > 24 || d[i + 2] > 24) return true;
    }
    return false;
  });
}

test("text mode renders typed text and exports a PNG", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Text", exact: true }).click();
  await page.locator("#text-source").fill("HELLO");

  const canvas = page.locator("canvas").first();
  await expect
    .poll(async () => canvasHasContent(canvas), {
      timeout: 30_000,
      message: "Text ASCII canvas should show the rendered letters",
    })
    .toBe(true);

  await page.getByRole("button", { name: /PNG frame/i }).click();
  await page.getByRole("button", { name: /Export PNG frame/i }).click();
  await expect(page.getByRole("button", { name: /Download/i })).toBeVisible({ timeout: 60_000 });
});

test("image mode renders an uploaded image and exports a PNG", async ({ page }) => {
  await page.goto("/");

  // Generate a gradient PNG fixture in-page (no binary fixtures in the repo).
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 180;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 320, 180);
    g.addColorStop(0, "#22d3ee");
    g.addColorStop(1, "#f472b6");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 320, 180);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(160, 90, 48, 0, Math.PI * 2);
    ctx.fill();
    return c.toDataURL("image/png");
  });
  const fixture = join(tmpdir(), `ascii-gaze-e2e-${Date.now()}.png`);
  writeFileSync(fixture, Buffer.from(dataUrl.split(",")[1], "base64"));

  await page.locator('input[type="file"]').setInputFiles(fixture);

  const canvas = page.locator("canvas").first();
  await expect
    .poll(async () => canvasHasContent(canvas), {
      timeout: 30_000,
      message: "Image ASCII canvas should show the rendered image",
    })
    .toBe(true);

  await page.getByRole("button", { name: /PNG frame/i }).click();
  await page.getByRole("button", { name: /Export PNG frame/i }).click();
  await expect(page.getByRole("button", { name: /Download/i })).toBeVisible({ timeout: 60_000 });
});
