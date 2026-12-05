import { expect, test } from "@playwright/test";
import { currentTotp } from "./totp";

test.use({ trace: "off", screenshot: "off" });

test("Keycloak rejects an invalid code and returns demo-user to the portal after a valid code", async ({ page }) => {
  const accountUrl = process.env.KEYCLOAK_TEST_ACCOUNT_URL;
  const secret = process.env.TEST_DEMO_USER_TOTP_SECRET;
  test.skip(!accountUrl || !secret, "Requires the running demo and its registered test authenticator");
  await page.goto(new URL(accountUrl!).origin);
  await page.getByRole("button", { name: /Мобильный 2FA/ }).click();
  await page.getByRole("button", { name: "Войти с TOTP" }).click();
  const username = process.env.TEST_OTP_USERNAME || "demo-user";
  await page.locator("#username").fill(username);
  await page.locator("#password").fill(process.env.TEST_OTP_PASSWORD || "demo-pass");
  await page.locator("#kc-login").click();
  await expect(page.getByText(username, { exact: true })).toBeVisible();
  await expect(page.locator("#kc-totp-secret-qr-code")).toHaveCount(0);
  await page.getByLabel("One-time code").fill("0");
  await page.locator("#kc-login").click();
  await expect(page.getByRole("alert")).toBeVisible();

  const profile = page.waitForResponse(response => new URL(response.url()).pathname === "/api/me");
  await page.getByLabel("One-time code").fill(currentTotp(secret!));
  await page.locator("#kc-login").click();
  expect((await profile).status()).toBe(200);
  await expect(page.getByRole("heading", { name: /Добро пожаловать.*Demo User/i })).toBeVisible();
});
