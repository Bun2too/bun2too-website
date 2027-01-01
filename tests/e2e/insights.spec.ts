import { test, expect } from "@playwright/test";
test("public article content renders on the server and opens within the main site", async ({
  page,
  request,
}) => {
  const response = await request.get("/insights");
  const html = await response.text();
  expect(html).toContain('data-insights-state="ready"');
  expect(html).toContain("From AI prototype to useful customer workflows");
  expect(html).not.toContain("Taking a short pause");
  await page.goto("/insights");
  await expect(page.locator(".insight-card")).toHaveCount(10);
  await page
    .locator(".insight-card")
    .first()
    .getByRole("link", { name: /^Read / })
    .click();
  await expect(page).toHaveURL(/\/insights\/fixture-ai-delivery$/);
  await expect(page.locator(".insight-prose").first()).toContainText(
    "Reliable AI delivery starts",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://bun2too.com/insights/fixture-ai-delivery",
  );
  const missing = await request.get("/insights/fixture-missing");
  expect(missing.status()).toBe(404);
  const feed = await request.get("/insights/feed.xml");
  expect(feed.status()).toBe(200);
  expect(await feed.text()).toContain("<rss");
});
test("insights reuses the consent form and exposes feeds without overflow", async ({
  page,
}) => {
  await page.goto("/insights");
  await expect(page.locator("main h1")).toContainText("Human thinking.");
  await expect(
    page.getByRole("link", { name: "RSS", exact: true }),
  ).toHaveAttribute("href", "/insights/feed.xml");
  await expect(
    page.getByRole("link", { name: "Atom", exact: true }),
  ).toHaveAttribute("href", "/insights/feed.atom");
  await expect(
    page
      .locator(".newsletter-form")
      .getByLabel("AI & automation", { exact: true }),
  ).toBeChecked();
  await expect(
    page
      .locator(".newsletter-form")
      .getByLabel("I agree to receive email updates", { exact: false }),
  ).not.toBeChecked();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("visitors page through articles, choose how many to see, and open the archive", async ({
  page,
}) => {
  const cards = page.locator(".insight-card");
  await page.goto("/insights");
  await expect(page.locator(".insights-bar")).toContainText(
    "1–10 of 23 articles",
  );
  await page.getByRole("link", { name: "Older →" }).click();
  await expect(page).toHaveURL(/\/insights\?page=2$/);
  await expect(cards.first()).toContainText("Fixture note 11");
  await expect(page.locator(".insight-featured")).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://bun2too.com/insights?page=2",
  );
  await page.getByRole("link", { name: "Show 20 articles per page" }).click();
  await expect(page).toHaveURL(/\/insights\?per=20$/);
  await expect(cards).toHaveCount(20);
  await page.getByRole("link", { name: "Page 2", exact: true }).click();
  await expect(page).toHaveURL(/page=2&per=20$/);
  await expect(cards).toHaveCount(3);
  await page.getByRole("link", { name: /^Browse the archive \(3\)/ }).click();
  await expect(page).toHaveURL(/\/insights\/archive$/);
  await expect(page.locator("main h1")).toContainText("Earlier notes.");
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText("Fixture note 24");
  await page.goto("/insights?page=999&per=7");
  await expect(page.locator(".insights-bar")).toContainText("21–23 of 23");
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("embedded signup permits only the selected framing origins", async ({
  page,
}) => {
  const response = await page.goto("/insights/signup");
  expect(response?.headers()["content-security-policy"]).toContain(
    "https://editorial.example.invalid",
  );
  await expect(page.locator(".newsletter-form")).toBeVisible();
  await expect(page.locator(".site-header")).toBeHidden();
});
