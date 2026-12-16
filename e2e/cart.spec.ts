import { expect, test } from "@playwright/test";

const PRODUCT_PATH = "/product/luxury-bathroom-vanity-cabinet";
const PRODUCT_NAME = "Luxury Bathroom Vanity Cabinet";

async function openProduct(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    (window as unknown as { __lastOpenedUrl: string }).__lastOpenedUrl = "";
    window.open = ((url?: string | URL) => {
      (window as unknown as { __lastOpenedUrl: string }).__lastOpenedUrl = String(url || "");
      return null;
    }) as typeof window.open;
  });
  await page.goto(PRODUCT_PATH, { waitUntil: "domcontentloaded" });
}

test("add to cart, quantity, subtotal and persistence", async ({ page }) => {
  await openProduct(page);
  await expect(page.getByRole("heading", { name: PRODUCT_NAME })).toBeVisible();
  await page.locator("main > div").first().getByRole("button", { name: "Add to Cart", exact: true }).click();

  const cart = page.getByRole("dialog");
  await expect(cart).toContainText("Your Shopping Cart");

  await page.getByRole("button", { name: `Increase quantity of ${PRODUCT_NAME}` }).click();
  await expect(cart.getByText("₦500,000", { exact: true }).first()).toBeVisible();

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Shopping cart, 2 items/ }).click();
  await expect(page.getByRole("dialog")).toContainText("₦500,000");
  await expect(page.getByRole("dialog")).toContainText(PRODUCT_NAME);
});

test("checkout creates a reference and WhatsApp URL without clearing the cart", async ({ page }) => {
  await openProduct(page);
  await page.locator("main > div").first().getByRole("button", { name: "Add to Cart", exact: true }).click();
  const cart = page.getByRole("dialog");

  await cart.getByLabel("Your name").fill("Ada Okafor");
  await cart.getByLabel("WhatsApp phone (for follow-up)").fill("08012345678");
  await cart.getByLabel("Delivery location").fill("Lekki, Lagos");
  await cart.getByLabel("Additional notes").fill("Please call before delivery");

  await cart.getByRole("button", { name: "Order via WhatsApp" }).click();

  const modal = page.getByRole("dialog").filter({ hasText: "Order enquiry created" });
  await expect(modal).toBeVisible();
  const reference = await modal.locator("strong").first().innerText();
  expect(reference).toMatch(/^PBK-/);
  await expect(modal).toContainText(PRODUCT_NAME);
  await expect(modal.getByRole("link", { name: /Open WhatsApp Again/ })).toBeVisible();

  const openedUrl = await page.evaluate(
    () => (window as unknown as { __lastOpenedUrl: string }).__lastOpenedUrl,
  );
  expect(openedUrl).toContain("wa.me/2348000000000");
  expect(openedUrl).toContain("%E2%82%A6");
  expect(openedUrl).toContain(reference);

  await modal.getByRole("button", { name: /Copy Order Message/ }).click();
  await expect(modal.getByRole("button", { name: "Copied" })).toBeVisible();

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Shopping cart, 1 item/ }).click();
  await expect(page.getByRole("dialog")).toContainText(PRODUCT_NAME);
});

test("duplicate client references do not create a second enquiry", async ({ request }) => {
  const list = await request.get("/api/v1/catalog/products/?search=PBK-001&page_size=5");
  const product = (await list.json()).results[0];

  const payload = {
    client_reference: `E2E-${Date.now()}`,
    customer_name: "E2E Customer",
    phone: "08012345678",
    delivery_location: "Lagos",
    items: [{ product_id: product.id, quantity: 1, unit_price: product.price }],
  };

  const first = await request.post("/api/v1/orders/checkout/", { data: payload });
  expect(first.ok()).toBeTruthy();
  const firstBody = await first.json();
  expect(firstBody.duplicate).toBe(false);

  const second = await request.post("/api/v1/orders/checkout/", { data: payload });
  expect(second.ok()).toBeTruthy();
  const secondBody = await second.json();
  expect(secondBody.duplicate).toBe(true);
  expect(secondBody.reference).toBe(firstBody.reference);
});
