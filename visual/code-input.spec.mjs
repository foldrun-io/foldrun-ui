import { test, expect } from "@playwright/test";

const boxes = (page) => page.getByRole("textbox").evaluateAll((els) => els.map((e) => e.value).join(""));

test("typing over a full code replaces it, a digit that was already there included", async ({ page }) => {
  await page.goto("/code-input/");
  await page.getByRole("textbox").first().click();
  await page.keyboard.type("760350");
  await expect(page.locator("output")).toHaveText("760350");
  // The 0 in the third box is typed again as 0: the caret still moves on.
  await page.getByRole("textbox").first().click();
  await page.keyboard.type("120456");
  expect(await boxes(page)).toBe("120456");
});

test("the last digit typed again hands over the code", async ({ page }) => {
  await page.goto("/code-input/");
  await page.getByRole("textbox").first().click();
  await page.keyboard.type("111111");
  await page.keyboard.type("1");
  await expect(page.locator("output")).toHaveText("111111,111111");
});
