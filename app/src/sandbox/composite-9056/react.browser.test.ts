import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

// https://github.com/ariakit/ariakit/issues/9056
for (const virtualFocus of [false, true]) {
  const name = virtualFocus ? "Virtual focus" : "Roving focus";
  const prefix = virtualFocus ? "virtual" : "roving";
  test(`${name}: keeps the active item when its ID changes`, async () => {
    const toolbar = page.getByRole("toolbar", { name });
    const one = toolbar.getByRole("button", { name: "One" });
    const two = toolbar.getByRole("button", { name: "Two" });
    const three = toolbar.getByRole("button", { name: "Three" });
    const activeId = page.getByRole("status", { name: `${name} active ID` });
    const initialId = two.element().id;

    one.element().focus();
    await userEvent.keyboard("{ArrowDown}");
    if (virtualFocus) {
      await expect
        .element(toolbar)
        .toHaveAttribute("aria-activedescendant", initialId);
    } else {
      await expect.element(two).toHaveFocus();
    }
    await expect.element(activeId).toHaveTextContent(initialId);

    await userEvent.keyboard("{Enter}");
    await expect.element(two).toHaveAttribute("id", `${prefix}-two`);
    await expect.element(activeId).toHaveTextContent(`${prefix}-two`);
    if (virtualFocus) {
      await expect
        .element(toolbar)
        .toHaveAttribute("aria-activedescendant", `${prefix}-two`);
      await expect.element(toolbar).toHaveFocus();
    } else {
      await expect.element(two).toHaveFocus();
      await expect.poll(() => two.element().tabIndex).toBe(0);
    }
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(activeId).toHaveTextContent(`${prefix}-three`);
    if (virtualFocus) {
      await expect
        .element(toolbar)
        .toHaveAttribute("aria-activedescendant", `${prefix}-three`);
    } else {
      await expect.element(three).toHaveFocus();
    }

    await userEvent.keyboard("{ArrowUp}");
    await userEvent.keyboard("{Enter}");
    await expect.element(two).toHaveAttribute("id", initialId);
    await expect.element(activeId).toHaveTextContent(initialId);
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(activeId).toHaveTextContent(`${prefix}-one`);
    if (virtualFocus) {
      await expect
        .element(toolbar)
        .toHaveAttribute("aria-activedescendant", `${prefix}-one`);
    } else {
      await expect.element(one).toHaveFocus();
    }

    const section = page.getByRole("region", { name });
    await section.getByRole("button", { name: "Rename inactive item" }).click();
    await expect.element(three).toHaveAttribute("id", `${prefix}-last`);
    await expect.element(activeId).toHaveTextContent(`${prefix}-one`);
  });
}
