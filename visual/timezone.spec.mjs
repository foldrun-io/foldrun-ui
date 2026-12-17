import { test, expect } from "@playwright/test";

test("selection limits visible options and searches the full timezone list", async ({ page }) => {
  await page.goto("/timezone/");
  const input = page.getByRole("combobox");
  await input.click();
  const options = page.getByRole("option");
  await expect(options).toHaveCount(60);
  await input.fill("Pacific/Auckland");
  await expect(options).toHaveCount(1);
  await input.press("Enter");
  await expect(input).toHaveValue("Pacific/Auckland");
});

test("editing the search keeps the list open and submits only the committed zone", async ({ page }) => {
  await page.goto("/timezone/");
  const input = page.getByRole("combobox");
  const submitted = () => page.locator("form").evaluate((form) => new FormData(form).getAll("timezone"));
  const valid = () => page.locator("form").evaluate((form) => form.checkValidity());
  await input.fill("tehran");
  expect(await valid()).toBe(false);
  await input.press("Enter");
  expect(await submitted()).toEqual(["Asia/Tehran"]);
  await input.fill("");
  expect(await valid()).toBe(true);
  await input.fill("syd");
  await expect(page.getByRole("option")).toHaveCount(1);
  await input.click();
  await expect(input).toHaveValue("syd");
  await expect(page.getByRole("listbox")).toBeVisible();
  expect(await submitted()).toEqual(["Asia/Tehran"]);
  await input.press("Enter");
  expect(await submitted()).toEqual(["Australia/Sydney"]);
  await input.click();
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  await expect(page.getByRole("listbox")).toBeHidden();
});
