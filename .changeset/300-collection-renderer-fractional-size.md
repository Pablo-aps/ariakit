---
"@ariakit/react-components": patch
---

Fixed horizontal measured `CollectionRenderer` items growing repeatedly when fractional padding is rounded during layout. Use the observed border-box size so fractional item resizes remain accurate in both writing modes. This also applies to components built on `CollectionRenderer`, such as `CompositeRenderer`, `ComboboxRenderer`, and `SelectRenderer`.
