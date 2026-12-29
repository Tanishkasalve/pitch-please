import { test, expect, Page } from "@playwright/test";
const password = "Pitch-test-321";
async function profile(page: Page, name: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Start Playing" }).click();
  await page.locator("[name=name]").fill(name);
  await page.locator("[name=password]").fill(password);
  await page.locator(".avatars button").nth(3).click();
  await page.locator("form .primary").click();
  await expect(page.locator(".modes")).toBeVisible();
}
async function start(page: Page, mode: number) {
  await page.locator(".mode").nth(mode).click();
  if (mode === 1) {
    await page.locator("[name=guest]").fill("Guest");
    await page.locator("dialog .primary").click();
  }
  await page.locator(".playArea .primary").click();
  await page.locator(".playArea .primary").click();
}
async function pitch(page: Page, value: string) {
  await page.locator("textarea").fill(value);
  await page.locator(".entry .primary").click();
}
async function results(page: Page) {
  await expect(page.locator(".funding")).toBeVisible();
  await page.getByRole("button", { name: "Reveal all" }).click();
  await expect(page.locator(".report")).toBeVisible();
  await expect(page.locator(".deal")).toHaveCount(6);
}
const strong =
  "We sell to office workers for ₹100 because each unit costs ₹40. We will test it with 20 customers before launch.";
test("solo, interruption, twist, language, saved progress, ranking and login", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const name = "Founder" + Date.now();
  await profile(page, name);
  await start(page, 0);
  await page.locator(".mic button").click();
  await expect(page.locator(".mic")).toContainText("Sarvam key");
  await pitch(page, strong);
  await expect(page.locator(".exchange")).toContainText("Investor interruption");
  await page.locator(".language select").selectOption("hi");
  await expect(page.locator(".brief")).toContainText("परेशानी");
  await pitch(page, "हम 20 लोगों को दिखाएँगे ताकि उन्हें भरोसा हो।");
  await expect(page.locator(".exchange")).toContainText("निवेशक का सवाल");
  await page.locator(".language select").selectOption("hg");
  await pitch(page, "Pehle 20 customers ke liye demo karenge kyunki trust chahiye.");
  await expect(page.locator(".twist")).toBeVisible();
  await page.reload();
  await expect(page.locator(".twist")).toContainText("Twist aa gaya");
  await page.locator(".language select").selectOption("en");
  await pitch(
    page,
    "I will run a test with 20 customers because we need a better service and a refund plan.",
  );
  await expect(page.locator(".exchange")).toContainText("Investor interruption");
  await pitch(page, strong);
  await results(page);
  const score = await page.locator(".summary").innerText();
  expect(score).toContain("Score");
  await expect(page.locator(".rewards")).toContainText("First Deal");
  const amount = await page.locator(".funding h2").innerText();
  await page.locator(".stagebar button").click();
  await expect(page.locator(".stats")).toContainText(amount);
  await page.locator(".shortcuts button").nth(1).click();
  await expect(page.locator("table")).toContainText(name);
  await page.locator(".close").click();
  await page.locator('[aria-label="My profile"]').click();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.locator("[name=name]").fill(name);
  await page.locator("[name=password]").fill(password);
  await page.locator("form .primary").click();
  await expect(page.locator(".stats")).toContainText(amount);
  await page.getByRole("button", { name: "View results" }).click();
  await results(page);
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.locator(".brief")).toBeVisible();
  expect(errors).toEqual([]);
});
test("two players share the same challenge and get independent scores", async ({ page }) => {
  await profile(page, "Battle" + Date.now());
  await start(page, 1);
  const challenge = await page.locator(".brief h2").innerText();
  await pitch(page, strong);
  await pitch(page, strong);
  const twist = await page.locator(".twist h2").innerText();
  await pitch(page, strong);
  await page.locator(".playArea .primary").click();
  await expect(page.locator(".brief h2")).toHaveText(challenge);
  await page.locator(".playArea .primary").click();
  await pitch(page, "I have a plan.");
  await pitch(page, "It will work.");
  await expect(page.locator(".twist h2")).toHaveText(twist);
  await pitch(page, "No idea.");
  await results(page);
  await expect(page.locator(".winner")).toContainText("Winner");
  await page.locator(".winner button").last().click();
  await expect(page.locator(".funding")).toContainText("Guest");
});
test("one-minute pitch and survival record", async ({ page }) => {
  await profile(page, "Speed" + Date.now());
  await start(page, 2);
  await expect(page.locator(".clock")).toBeVisible();
  await pitch(page, strong);
  await results(page);
  await page.locator(".stagebar button").click();
  await start(page, 3);
  await pitch(page, strong);
  await pitch(
    page,
    "We will test a better service and offer refunds to 20 buyers because we can lower the cost.",
  );
  await expect(page.locator(".target")).toContainText("Rounds survived 1");
  await pitch(page, "No");
  await results(page);
  await expect(page.locator(".summary")).toContainText("Rounds survived 1");
  await page.locator(".stagebar button").click();
  await expect(page.locator(".stats .card").last()).toContainText("1");
});
test("phone layout and guarded requests", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  for (const lang of ["en", "hi", "hg"]) {
    await page.locator(".language select").selectOption(lang);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  }
  expect(
    (await page.request.post("/api/game", { data: { action: "start", mode: "solo" } })).status(),
  ).toBe(401);
});
