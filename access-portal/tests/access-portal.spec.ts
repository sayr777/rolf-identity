import { expect, test } from "@playwright/test";

test.describe("Access Portal", () => {
  test("opens overview with access metrics", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ПОРТАЛ ДОСТУПОВ")).toBeVisible();
    await expect(page.getByText("Добро пожаловать, Демо Пользователь")).toBeVisible();
    await expect(page.getByText("Активные доступы")).toBeVisible();
    await expect(page.getByText("Последние заявки")).toBeVisible();
    await expect(page.getByText("demo-user@example.test · auth-sandbox")).toBeVisible();
  });

  test("user creates an access request", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Создать заявку/ }).first().click();
    await expect(page.getByRole("heading", { name: "Запросить доступ" })).toBeVisible();
    await page.locator("select[name=system]").selectOption({ label: "Data Platform" });
    await page.locator("select[name=role]").selectOption({ label: "Analyst" });
    await page.locator("textarea[name=reason]").fill("Подготовка квартального отчёта");
    await page.getByRole("button", { name: "Отправить заявку" }).click();
    await expect(page.getByText("Заявка создана и отправлена на согласование")).toBeVisible();
    await expect(page.getByText("Data Platform")).toBeVisible();
    await expect(page.locator("tbody").getByText("На согласовании").last()).toBeVisible();
  });

  test("approver can approve a pending request", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Выбрать роль").selectOption("approver");
    await expect(page.getByRole("heading", { name: "Заявки на доступ" })).toBeVisible();
    await expect(page.getByText("REQ-1048")).toBeVisible();
    await page.getByRole("button", { name: "Одобрить" }).first().click();
    await expect(page.getByText("REQ-1048: заявка одобрена")).toBeVisible();
    await expect(page.getByText("Одобрена").first()).toBeVisible();
  });

  test("admin can inspect catalog, users and audit", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Выбрать роль").selectOption("admin");
    await page.getByRole("button", { name: "Каталог ролей" }).click();
    await expect(page.locator("h2").filter({ hasText: "Каталог ролей" })).toBeVisible();
    await expect(page.getByText("CRM РОЛЬФ")).toBeVisible();
    await page.getByRole("button", { name: "Пользователи" }).click();
    await expect(page.locator("h2").filter({ hasText: "Пользователи" })).toBeVisible();
    await expect(page.getByText("Анна Аналитик")).toBeVisible();
    await page.getByRole("button", { name: "Аудит" }).click();
    await expect(page.locator("h2").filter({ hasText: "Журнал аудита" })).toBeVisible();
    await expect(page.getByText("выполнила вход через WebAuthn")).toBeVisible();
  });
});
