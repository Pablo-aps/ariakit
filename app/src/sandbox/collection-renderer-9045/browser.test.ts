import { expect, test } from "vitest";
import { page } from "vitest/browser";

async function waitFrames(count: number) {
  for (let i = 0; i < count; i += 1) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

// https://github.com/ariakit/ariakit/issues/9045
test("a measured horizontal list with fractional padding stops growing", async () => {
  await page.getByRole("button", { name: "Show wrapping list" }).click();
  await expect.element(page.getByCss("#last")).toBeVisible();
  const last = page.getByCss("#last").element();
  await waitFrames(8);
  const width = last.getBoundingClientRect().width;
  await waitFrames(12);
  expect(last.getBoundingClientRect().width).toBeCloseTo(width, 1);
  expect(width).toBeLessThan(240);
});

test("a measured horizontal list keeps fractional item resizes in both writing modes", async () => {
  await page.getByRole("button", { name: "Show resizable list" }).click();
  await expect.element(page.getByCss("#resizable-item-19")).toBeVisible();
  const list = page.getByCss("#resizable-renderer").element() as HTMLElement;
  const first = page.getByCss("#resizable-item-0").element();
  const last = page.getByCss("#resizable-item-19").element();
  await expect
    .poll(() => list.getBoundingClientRect().width)
    .toBeCloseTo(800, 1);

  const checkOffsets = async () => {
    await expect
      .poll(() => {
        const firstBox = first.getBoundingClientRect();
        const lastBox = last.getBoundingClientRect();
        return lastBox.left - firstBox.left - 19 * firstBox.width;
      })
      .toBeCloseTo(0, 1);
    await expect
      .poll(
        () =>
          list.getBoundingClientRect().width -
          20 * first.getBoundingClientRect().width,
      )
      .toBeCloseTo(0, 1);
  };

  // Resize the DOM without a React render. The items must be remeasured even
  // when the individual resize is less than a quarter pixel.
  list.style.setProperty("--item-width", "40.125px");
  await checkOffsets();
  expect(first.getBoundingClientRect().width).toBeGreaterThan(40);

  list.style.setProperty("--item-writing-mode", "vertical-rl");
  list.style.setProperty("--item-width", "40.5px");
  await checkOffsets();
  await expect
    .poll(() => list.getBoundingClientRect().width)
    .toBeCloseTo(810, 1);
});
