import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { flushFrames } from "#app/test-utils/browser.ts";
import { getBox } from "#app/test-utils/browser/ariakit-ui.ts";

// https://github.com/ariakit/ariakit/issues/9050
test.each(["end", "both"])(
  "reserves %s padding without expanding the last measured item",
  async (kind) => {
    await page.getByRole("button", { name: `Show ${kind} padding` }).click();
    const control = page.getByRole("region", { name: "Control" });
    const padded = page.getByRole("region", { name: "Padded" });
    const last = padded.getByRole("listitem").last();
    const controlLast = control.getByRole("listitem").last();
    const list = padded.getByRole("list");
    await expect.element(last).toMatchTextContent("Version 3");
    await expect.element(controlLast).toMatchTextContent("Version 3");
    await flushFrames(10);
    const expectedWidth = getBox(controlLast).width;
    expect(expectedWidth).toBeLessThan(240);
    for (let frame = 0; frame < 10; frame += 1) {
      expect(getBox(last).width).toBeCloseTo(expectedWidth, 0);
      expect(getBox(list).right - getBox(last).right).toBeCloseTo(16, 0);
      await flushFrames(1);
    }
  },
);

test("one jump to the end of a long measured list keeps the last item in view", async () => {
  await page.getByRole("button", { name: "Show long list" }).click();
  const region = page.getByRole("region", { name: "Long list" });
  await expect.element(region.getByRole("listitem").first()).toBeVisible();
  await flushFrames(10);
  await region.getByRole("button", { name: "Latest" }).click();
  const list = region.getByRole("list");
  const scroller = list.element().parentElement;
  if (!scroller) throw new Error("Missing scroller");
  await expect
    .poll(() => {
      const last = scroller.querySelector('[role="listitem"]:last-child');
      return last?.textContent?.startsWith("Version 301:");
    })
    .toBe(true);
  await flushFrames(10);
  const last = region.getByRole("listitem").last();
  expect(getBox(last).left).toBeGreaterThanOrEqual(
    scroller.getBoundingClientRect().left - 1,
  );
  expect(getBox(last).right).toBeLessThanOrEqual(
    scroller.getBoundingClientRect().right + 1,
  );
  expect(
    scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft,
  ).toBeCloseTo(0, 0);
});
