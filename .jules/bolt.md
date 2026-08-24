# Performance Learnings
## DOM Layout Thrashing in Scroll Handlers
Reading `el.offsetTop` synchronously within a scroll event listener causes severe layout thrashing. The browser is forced to recalculate the layout on every scroll tick.
**Solution**: Cache element offsets on initialization and window resize. Read from the cache during scroll events. Additionally, throttle the scroll event handler using `requestAnimationFrame` to ensure it doesn't run more often than the browser can paint.
