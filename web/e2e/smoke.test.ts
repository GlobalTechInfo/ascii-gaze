import { test, expect, type Locator, type Page } from "@playwright/test";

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

/** Set a React-controlled range input to a value via the native setter. */
async function setRange(page: Page, selector: string, value: number): Promise<void> {
  await page.locator(selector).evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
    setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

test("loads the sample, renders ASCII live, and exports a GIF", async ({ page }) => {
  await page.goto("/");

  // The bundled sample auto-loads and its <video> reports readiness.
  await page.waitForFunction(
    () => {
      const v = document.querySelector("video");
      return !!v && v.readyState >= 2 && v.videoWidth > 0;
    },
    { timeout: 30_000 },
  );

  // The live loop should paint the ASCII grid shortly after readiness.
  const canvas = page.locator("canvas").first();
  await expect
    .poll(async () => canvasHasContent(canvas), {
      timeout: 30_000,
      message: "ASCII canvas should show non-black content",
    })
    .toBe(true);

  // Defaults are 180 cols / 30 fps: dial down so the sample exports fast.
  await page.getByRole("button", { name: "1x", exact: true }).click();
  await setRange(page, "#cols", 40);
  await setRange(page, "#fps", 4);

  // Export the default format (GIF).
  await page.getByRole("button", { name: /Export Animated GIF/i }).click();
  await expect(page.getByRole("button", { name: /Download/i })).toBeVisible({ timeout: 120_000 });
  await page.screenshot({ path: "e2e/artifacts/gif.png" });

  // The result preview should be visible (img for a GIF).
  await expect(page.getByRole("img", { name: /ASCII export preview/i })).toBeVisible();
});
