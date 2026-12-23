# Horizontal CollectionRenderer end-padding history

This standalone reproduction compares today's horizontal layout, a last-item `marginRight: paddingEnd` (option A in [#9050](https://github.com/ariakit/ariakit/issues/9050)), and the app-level `width: "max-content"` workaround on Ariakit 0.8.0.

Each case reaches the same three items. One starts with the title already last. The other starts with a fourth item, lets the title be measured as the penultimate item, and removes the fourth item. There are three `estimatedItemSize` values (48, 80 and 160) and the same unconstrained scroll viewport, typography, item keys and end padding.

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
```

The runner serves the built application on loopback, waits for stable dimensions, and checks all 54 combinations in Chromium, Firefox and WebKit. It prints the widths, line counts and trailing space and writes `history-results.json`. This file and the built bundle are ignored.

On the current release and the max-content workaround, the final title is about 561px wide and one line on both paths. Option A limits a fresh last item's width to about 80px or 160px, while the same item measured before its neighbor is removed keeps its approximately 561px width. The final items and props are identical. The WebKit ResizeObserver notifications observed during dynamic removal are logged separately.
