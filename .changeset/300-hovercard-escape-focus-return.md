---
"@ariakit/react-components": patch
"@ariakit/react": patch
---

Fixed [`Menu`](https://ariakit.com/reference/menu) and [`Hovercard`](https://ariakit.com/reference/hovercard) closing a second time after Escape when the application keeps them open or explicitly opens them again. The popup stays closed when focus returns to an anchor that automatically shows it.
