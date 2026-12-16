import { expect, test } from "@playwright/test";

test("shop filters and product search return live catalogue results", async ({ page }) => {
  await page.goto("/shop", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Shop");

  await expect(page.getByRole("button", { name: /Shopping cart/ })).toBeEnabled({ timeout: 60_000 });
  await page.getByRole("button", { name: "Search products" }).click();
  await page.getByPlaceholder("Search vanities, faucets, sinks…").fill("vanity");
  await expect(page.getByRole("dialog")).toContainText("Luxury Bathroom Vanity Cabinet");
  await page.getByRole("dialog").getByRole("link", { name: /View all results/ }).click();
  await expect(page).toHaveURL(/search=vanity/);
  await expect(page.getByRole("heading", { name: "Luxury Bathroom Vanity Cabinet", exact: true })).toBeVisible();
});

test("content pages and sitemap render", async ({ page }) => {
  for (const path of ["/about", "/contact", "/sitemap.xml", "/robots.txt"]) {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.ok()).toBeTruthy();
  }
  await page.goto("/contact", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("admin login reaches the dashboard", async ({ page }) => {
  await page.goto("/login");
  const { E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD } = process.env;
  if (!E2E_ADMIN_EMAIL || !E2E_ADMIN_PASSWORD) {
    throw new Error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD for the test staff account.");
  }
  await page.getByLabel("Email address").fill(E2E_ADMIN_EMAIL);
  await page.getByLabel("Password").fill(E2E_ADMIN_PASSWORD);
  const loginResponse = page.waitForResponse((response) => response.url().endsWith("/accounts/login/") && response.request().method() === "POST", { timeout: 90_000 });
  await page.getByRole("button", { name: "Sign In" }).click();
  expect((await loginResponse).ok()).toBeTruthy();
  await expect(page).toHaveURL(/\/admin/, { timeout: 90_000 });
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({ timeout: 90_000 });
});

test.describe("mobile experience", () => {
  test.skip(() => test.info().project.name !== "mobile");

  test("navigation menu opens and the layout does not overflow", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("button", { name: /Shopping cart/ })).toBeEnabled({ timeout: 60_000 });
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
    await expect(page.getByRole("dialog")).toContainText("Shop");

    await page.getByRole("dialog").getByRole("link", { name: "Shop" }).click();
    await expect(page).toHaveURL(/\/shop/);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
