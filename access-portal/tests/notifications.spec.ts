import { expect, test, type Page } from "@playwright/test";

test.use({ trace: "off", screenshot: "off" });

test("assigned approver receives a live request and can clear the unread counter", async ({ browser }) => {
  const account = process.env.KEYCLOAK_TEST_ACCOUNT_URL;
  test.skip(!account, "Requires the unified stack");
  test.setTimeout(60_000);
  async function enter(page: Page, login: string) {
    await page.goto(new URL(account!).origin);
    await page.locator("input[name=username]").fill(login);
    await page.locator("form").filter({ has: page.locator("input[name=username]") }).getByRole("button", { name: /Войти/ }).click();
    await page.locator("#username").fill(login);
    await page.locator("#password").fill("demo-pass");
    await page.locator("#kc-login").click();
    await page.getByRole("link", { name: "Управление доступами" }).click();
  }
  const manager = await browser.newPage();
  const applicant = await browser.newPage();
  try {
    await enter(manager, "demo-manager");
    const center = manager.getByRole("complementary", { name: "Центр уведомлений" });
    await center.getByRole("button", { name: /Уведомления ·/ }).click();
    await expect(center.getByText("Подключено", { exact: true })).toBeVisible();
    await enter(applicant, "demo-user");
    const sidebar = applicant.getByRole("complementary", { name: "Центр уведомлений" });
    await sidebar.getByRole("button", { name: /Уведомления ·/ }).click();
    await expect(sidebar.getByRole("listitem").filter({ hasText: "Вы вошли в систему через Keycloak" }).first()).toBeVisible({ timeout: 15_000 });
    await expect(sidebar.getByRole("listitem").filter({ hasText: "Вы вошли в портал" }).first()).toBeVisible();
    await applicant.getByLabel("Причина").fill("Проверка уведомлений");
    const created = applicant.waitForResponse(r => r.url().endsWith("/api/requests") && r.request().method() === "POST");
    await applicant.getByRole("button", { name: "Запросить доступ" }).click();
    const { id } = await (await created).json();
    await expect(center.getByRole("listitem").filter({ hasText: `заявка №${id}` })).toBeVisible();
    await expect(sidebar.getByRole("listitem").filter({ hasText: `заявка №${id}` })).toHaveCount(0);
    await center.getByRole("button", { name: "Отметить как прочитанные" }).click();
    await expect(center.getByRole("button", { name: "Уведомления · 0", exact: true })).toBeVisible();
  } finally {
    await manager.close(); await applicant.close();
  }
});
