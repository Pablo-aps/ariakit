# Horizontal CollectionRenderer paddingEnd reproduction

In this directory run:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:8000/?mode=pad16 and scroll horizontally. The last wrapping item grows until it fits its entire text on one line. Compare with http://127.0.0.1:8000/?mode=pad0 (stable, no trailing padding) and http://127.0.0.1:8000/?mode=last-margin (stable, 16px trailing space).

The package is pinned to 0.7.3. The same behavior was reproduced with the renderer source at Ariakit main commit d45ee94e5f24c37d4c68d9e370a690d5acf16c9b.
