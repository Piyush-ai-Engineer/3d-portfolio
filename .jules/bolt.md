## 2024-10-18 - R3F State Throttling
**Learning:** High-frequency DOM events (`scroll`, `mousemove`, `touchmove`) bound to standard React `useState` hooks inside parent components will cause devastating re-render cascades in React Three Fiber scenes.
**Action:** Always use mutable refs (`useRef`) to capture high-frequency continuous values. Pass the mutable ref object down to R3F child components and read from the `.current` property inside `useFrame` directly to avoid triggering React's reconciliation cycle.
