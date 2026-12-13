import { chromium } from "playwright";
import { existsSync } from "node:fs";
import sharp from "sharp";
const localChrome =
  process.env.HOME +
  "/Library/Caches/ms-playwright/chromium-1208/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const b = await chromium.launch({
  executablePath: existsSync(localChrome) ? localChrome : undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 1040 } });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("http://127.0.0.1:4175");
  async function snap(name, w) {
    await p.waitForTimeout(500);
    await sharp(await p.screenshot({ timeout: 30000 }))
      .resize(w)
      .toFile("/tmp/" + name + ".jpg");
  }
  await snap("wide", 900);
  // Each click swaps a picture for a 3D view, so re-query. A few are enough: many
  // software-rendered WebGL views at once make the check flaky.
  const badges = p.locator(".photo:has(img) .badge");
  for (let n = 0; n < 4 && (await badges.count()); n++)
    await badges.first().click();
  await p.locator("canvas").first().waitFor();
  await p.evaluate(() => scrollBy(0, 630));
  await snap("models", 1000);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await p.evaluate(() => scrollTo(0, 0));
  await snap("mobile", 390);
  await p.locator(".cardtitle").first().click();
  await p.getByText("Minta elkezdése", { exact: true }).click();
  await p.getByText("Következő", { exact: true }).click();
  await snap("step", 390);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.context().setOffline(true);
  await p.reload();
  // The open pattern's #minta link must also load offline.
  await p.locator("main.detail h2").waitFor();
  await p.getByRole("button", { name: "Vissza" }).click();
  await p.locator(".cardtitle").first().waitFor();
  await p.locator("nav").getByText("Tanulás").click();
  await p.locator("figure").waitFor();
  await p.locator("nav").getByText("Mintatár").click();
  await p.locator(".cardtitle").first().click();
  await p.locator("canvas").waitFor();
  await p.getByText("Mentés", { exact: true }).click();
  await p.locator("nav").getByText("Kedvencek").click();
  await p
    .locator(".cardtitle")
    .getByText("Mackó Misi")
    .or(p.locator(".cardtitle"))
    .first()
    .waitFor();
  await p.locator("nav").getByText("Mintatár").click();
  await p.getByPlaceholder("Minta keresése...").fill("sapka");
  if ((await p.locator(".cardtitle").count()) !== 1) throw Error("Keresés");
  console.log("offline OK");
} finally {
  await b.close();
}
