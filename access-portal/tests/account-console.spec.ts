import { expect, test } from "@playwright/test";

const accountUrl = process.env.KEYCLOAK_TEST_ACCOUNT_URL;

test.use({ trace: "off", locale: "en-US" });

test("imported user can load their profile in Keycloak Account Console", async ({ page }) => {
  test.skip(!accountUrl, "Set KEYCLOAK_TEST_ACCOUNT_URL to test the running demo realm");
  await page.goto(accountUrl!);
  await page.locator("#username").fill("demo-analyst");
  await page.locator("#password").fill("demo-pass");
  const profileResponse = page.waitForResponse(response =>
    new URL(response.url()).searchParams.get("userProfileMetadata") === "true"
  );
  await page.locator("#kc-login").click();
  const profile = await profileResponse;
  expect(profile.status()).toBe(200);
  expect((await profile.json()).username).toBe("demo-analyst");
  await expect(page.getByRole("heading", { name: /personal info/i })).toBeVisible();
});
