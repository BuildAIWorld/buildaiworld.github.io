// Keep ordinary scrolling and control input intact. Only browser defaults
// that reach the page can be cancelled.
export function restrictZoom() {
  const controller = new AbortController()
  const options = { capture: true, passive: false, signal: controller.signal }
  function cancel(event: Event) {
    if (event.cancelable) event.preventDefault()
  }
  for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) {
    window.addEventListener(type, cancel, options)
  }
  function pinch(event: TouchEvent) {
    if (event.touches.length > 1) cancel(event)
  }
  window.addEventListener('touchstart', pinch, options)
  window.addEventListener('touchmove', pinch, options)
  window.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || event.metaKey) cancel(event)
    },
    options,
  )
  window.addEventListener(
    'keydown',
    (event) => {
      if ((!event.ctrlKey && !event.metaKey) || event.altKey || event.isComposing) return
      if (
        ['+', '=', '-', '_', '−', '0'].includes(event.key) ||
        ['Equal', 'Minus', 'Digit0', 'NumpadAdd', 'NumpadSubtract', 'Numpad0'].includes(event.code)
      )
        cancel(event)
    },
    options,
  )
  return () => controller.abort()
}
