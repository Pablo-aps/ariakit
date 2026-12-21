import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { flushFrames } from "#app/test-utils/browser.ts";

test("Escape allows a controlled menu to stay open", async () => {
  await page.getByRole("button", { name: "Fruits" }).click();
  const input = page.getByRole("textbox", { name: "Search fruits" });
  await input.fill("an");
  await userEvent.keyboard("{Escape}");
  await flushFrames(4);
  await expect.element(input).toBeVisible();
  await expect.element(input).toHaveValue("");
  await expect.element(page.getByText("Menu closes: 1")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(input).not.toBeInTheDocument();
  await expect.element(page.getByText("Menu closes: 2")).toBeVisible();
});

test("Escape allows a controlled hovercard to stay open", async () => {
  await page.getByRole("button", { name: "Details" }).click();
  const input = page.getByRole("textbox", { name: "Search details" });
  await input.fill("an");
  await userEvent.keyboard("{Escape}");
  await flushFrames(4);
  await expect.element(input).toBeVisible();
  await expect.element(input).toHaveValue("");
  await expect.element(page.getByText("Hovercard closes: 1")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(input).not.toBeInTheDocument();
  await expect.element(page.getByText("Hovercard closes: 2")).toBeVisible();
});

test("an explicit reopen after Escape stays open", async () => {
  await page.getByRole("button", { name: "Reopen" }).click();
  const item = page.getByRole("menuitem", { name: "Reopen item" });
  await expect.element(item).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await flushFrames(4);
  await expect.element(item).toBeVisible();
});

test("the focus-visible callback still runs when Escape returns focus without reopening", async () => {
  const button = page.getByRole("button", { name: "Focus menu" });
  button.element().focus();
  await userEvent.keyboard("{ArrowDown}");
  const item = page.getByRole("menuitem", { name: "Focus item" });
  await expect.element(item).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await flushFrames(4);
  await expect.element(item).not.toBeInTheDocument();
  await expect.element(button).toHaveFocus();
  await expect.element(page.getByText("Focus callbacks: 2")).toBeVisible();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(item).toHaveFocus();
});

test("a synchronous focus callback does not reopen a hovercard after Escape", async () => {
  const anchor = page.getByRole("button", { name: "Focus card" });
  anchor.element().focus();
  const item = page.getByRole("button", { name: "Card item" });
  await item.click();
  await userEvent.keyboard("{Escape}");
  await flushFrames(4);
  await expect.element(item).not.toBeInTheDocument();
  await expect.element(anchor).toHaveFocus();
  await expect.element(page.getByText("Card focus callbacks: 2")).toBeVisible();
  await anchor.click();
  await expect.element(item).toBeVisible();
});
