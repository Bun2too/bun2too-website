import { test, expect, type Page } from "@playwright/test";
// A pretend Turnstile: no real challenge, subscription or email.
async function pretendTurnstile(page: Page, works = true) {
  const requests: string[] = [];
  await page.route("https://challenges.cloudflare.com/**", (route) => {
    requests.push(route.request().url());
    return works
      ? route.fulfill({
          contentType: "text/javascript",
          body: `window.turnstile = {
            render: (el, options) => { window.captcha = options; el.append("CAPTCHA"); return "one"; },
            reset: () => { window.resets = (window.resets || 0) + 1; },
            remove: () => {},
          };`,
        })
      : route.abort();
  });
  return requests;
}
const say = (page: Page, event: string, token?: string) =>
  page.evaluate(
    ([name, value]) =>
      (
        window as unknown as {
          captcha: Record<string, (token?: string) => void>;
        }
      ).captcha[name!](value),
    [event, token],
  );
test("the CAPTCHA loads only when a visitor gets close to the form", async ({
  page,
}) => {
  const requests = await pretendTurnstile(page);
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator(".newsletter-form")).not.toBeInViewport();
  await page.waitForTimeout(1000);
  expect(requests).toEqual([]);
  const before = await page.locator(".newsletter").boundingBox();
  await page.locator(".newsletter-form").scrollIntoViewIfNeeded();
  await expect(page.locator(".turnstile-container")).toHaveText("CAPTCHA");
  expect(requests).toHaveLength(1);
  const after = await page.locator(".newsletter").boundingBox();
  expect(after!.height).toBe(before!.height);
});
test("keyboard focus and a link to the form also load it", async ({ page }) => {
  const requests = await pretendTurnstile(page);
  await page.goto("/", { waitUntil: "load" });
  await page
    .locator(".newsletter-form input[type=email]")
    .evaluate((input: HTMLElement) => input.focus({ preventScroll: true }));
  await expect.poll(() => requests.length).toBe(1);
  await page.goto("/insights#subscribe");
  await expect(page.locator(".turnstile-container")).toHaveText("CAPTCHA");
});
test("nothing can be sent without a valid token", async ({ page }) => {
  await pretendTurnstile(page);
  let sent = "";
  await page.route("**/api/subscriptions", (route) => {
    sent = route.request().postDataJSON().captchaToken;
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/#subscribe");
  const button = page.getByRole("button", { name: "Subscribe" });
  await expect(page.locator(".turnstile-container")).toHaveText("CAPTCHA");
  await expect(button).toBeDisabled();
  await say(page, "callback", "first");
  await expect(button).toBeEnabled();
  await say(page, "expired-callback");
  await expect(button).toBeDisabled();
  await say(page, "callback", "second");
  await page.getByLabel("Your email address").fill("visitor@example.com");
  await page.locator('.newsletter-form input[name="consent"]').check();
  await button.click();
  await expect(page.locator(".form-message")).toContainText("Request received");
  expect(sent).toBe("second");
  await expect(button).toBeDisabled();
});
test("a blocked CAPTCHA tells the visitor what to do", async ({ page }) => {
  await pretendTurnstile(page, false);
  await page.goto("/#subscribe");
  await expect(page.locator(".newsletter-form [role=alert]")).toContainText(
    "Security verification could not load",
  );
});
