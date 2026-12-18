import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/choices/");
});

test("a full-width searchable select shows all matches and resets its value and rich label", async ({ page }) => {
  const form = page.getByRole("form", { name: "Searchable choices" });
  const select = form.getByRole("combobox");
  await expect(form.getByText("Translated choice")).toBeVisible();
  await expect(page.getByText("Translated placeholder")).toBeVisible();
  const width = element => element.evaluate(node => node.getBoundingClientRect().width);
  expect(await width(select)).toBeCloseTo(await width(form), 0);
  await select.click();
  await expect(page.getByRole("option")).toHaveCount(65);
  await select.fill("Choice 64");
  await select.press("Enter");
  await expect(select).toHaveValue("Choice 64");
  const submitted = () => form.evaluate(node => new FormData(node).get("choice"));
  expect(await submitted()).toBe("64");
  await form.getByRole("button", { name: "Reset choices" }).click();
  await expect(form.getByText("Translated choice")).toBeVisible();
  expect(await submitted()).toBe("0");
});

test("a required prompt retains its search input and focus after the first choice", async ({ page }) => {
  await page.getByRole("button", { name: "Open prompt" }).click();
  const input = page.getByRole("dialog").getByRole("combobox");
  await input.fill("Choice 7");
  await input.press("Enter");
  await expect(input).toHaveValue("Choice 7");
  await expect(input).toBeFocused();
});

test("focus alone leaves a completion unarmed for form submission", async ({ page }) => {
  const input = page.getByRole("combobox", { name: "Complete a word" });
  await input.focus();
  await expect(page.getByRole("option")).toHaveCount(2);
  await input.press("Enter");
  await expect(page.locator("output")).toHaveText("second");
  await expect(input).toHaveValue("second");
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveValue("first");
});

test("adding the last chip transfers focus to its removal button", async ({ page }) => {
  const input = page.getByRole("combobox", { name: "Add chips" });
  await input.fill("second");
  await input.press("Enter");
  await expect(input).toBeDisabled();
  await expect(page.getByRole("button", { name: "Remove second" })).toBeFocused();
});
