import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 860 },
  });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  await page.goto(process.env.COZY_URL || "http://127.0.0.1:5173");
  await page.waitForSelector(".strip img", { timeout: 15000 });
  await page.waitForTimeout(1800);
  if (process.argv.includes("--update-previews"))
    await page.screenshot({ path: "preview.png" });
  await page.mouse.move(707, 539);
  await page.mouse.down();
  await page.mouse.move(647, 581, { steps: 8 });
  await page.mouse.up();
  const moved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("cozy.v1")),
  );
  assert.ok(moved?.items.find((i) => i.k === "stool").z > 1.2, "drag stool");
  await page.getByTitle("撤销").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(900);
  if (process.argv.includes("--update-previews"))
    await page.screenshot({ path: "mobile.png" });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("cozy.v1")));
  await click("植物");
  await click("嫩芽");
  assert.equal((await state()).items.length, 13);
  await click("旋转");
  await click("复制");
  await click("删除");
  await click("撤销");
  assert.equal((await state()).items.length, 14);
  await click("重做");
  await page.reload();
  await page.waitForSelector(".strip img");
  await page.waitForTimeout(900);
  assert.equal((await state()).items.length, 13);
  await click("休闲客厅");
  await click("温馨卧室");
  assert.equal((await state()).t, 1);
  await click("灯光与时间");
  await click("夜晚");
  assert.equal((await state()).time, 3);
  const file = page.waitForEvent("download");
  await click("保存图片");
  const dl = await file;
  const out = await import("node:fs/promises").then(async (m) =>
    m.readFile(await dl.path()),
  );
  assert.equal(out.readUInt32BE(16), 2048);
  assert.equal(out.readUInt32BE(20), 2048);
  console.log("browser pass", out.length);
} finally {
  await browser.close();
}
