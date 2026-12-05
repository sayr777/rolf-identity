import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { currentTotp } from "./totp";

const accountUrl = process.env.KEYCLOAK_TEST_ACCOUNT_URL;
test.use({ viewport: { width: 360, height: 760 }, trace: "off", screenshot: "off" });

test("first-time mobile setup offers a QR and a manual key on the same form", async ({ page }) => {
  test.skip(!accountUrl, "Set KEYCLOAK_TEST_ACCOUNT_URL to test the running demo realm");
  await page.goto(new URL(accountUrl!).origin);
  await page.getByRole("button", { name: "2FA", exact: true }).click();
  await page.getByRole("button", { name: "Подключить FreeOTP+ впервые" }).click();
  await page.locator("#username").fill("demo-analyst");
  await page.locator("#password").fill("demo-pass");
  await page.locator("#kc-login").click();
  await expect(page.getByRole("heading", { name: "Подключение FreeOTP+" })).toBeVisible();
  const qr = page.locator("#kc-totp-secret-qr-code");
  await expect(qr).toBeVisible();
  expect(await qr.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("link", { name: /ввести ключ вручную/ }).click();
  await expect(page.locator("#kc-totp-secret-key")).toBeVisible();
  await expect(page.locator("#totp")).toBeEditable();
  await page.getByRole("button", { name: "Отмена" }).click();
  await expect(page.locator("#kc-totp-settings-form")).toHaveCount(0);
});

test("first confirmation registers FreeOTP+ and opens the welcome screen", async ({ page, request }) => {
  const admin = process.env.TEST_KEYCLOAK_ADMIN_TOKEN;
  test.skip(!accountUrl || !admin, "Requires a short-lived admin token for a disposable demo user");
  const origin = new URL(accountUrl!).origin;
  const users = `${origin}/auth/admin/realms/auth-sandbox/users`;
  const headers = { Authorization: `Bearer ${admin}` };
  const username = `otp-test-${randomUUID()}`;
  const password = randomUUID();
  const created = await request.post(users, { headers, data: {
    username, firstName: "Mobile", lastName: "Tester", email: `${username}@example.test`,
    emailVerified: true, enabled: true, credentials: [{ type: "password", value: password, temporary: false }],
  } });
  expect(created.status()).toBe(201);
  const user = created.headers().location;
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "2FA", exact: true }).click();
    await page.getByRole("button", { name: "Подключить FreeOTP+ впервые" }).click();
    await page.locator("#username").fill(username);
    await page.locator("#password").fill(password);
    await page.locator("#kc-login").click();
    await page.locator("#mode-manual").click();
    const secret = await page.locator("#kc-totp-secret-key").innerText();
    await page.locator("#userLabel").fill("FreeOTP+");
    await page.locator("#totp").fill(currentTotp(secret));
    await page.locator("#saveTOTPBtn").click();
    await expect(page.getByRole("heading", { name: /Добро пожаловать.*Mobile Tester/i })).toBeVisible();
    const credentials = await request.get(`${user}/credentials`, { headers });
    expect(credentials.status()).toBe(200);
    expect((await credentials.json()).some((c: {type: string; userLabel?: string}) =>
      c.type === "otp" && c.userLabel === "FreeOTP+")).toBe(true);
  } finally {
    expect((await request.delete(user, { headers })).status()).toBe(204);
  }
});
