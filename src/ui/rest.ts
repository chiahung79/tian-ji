const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) target.toggleAttribute('data-resting', !isIntersecting)
})

/** `v-rest` stills a drawing while it is scrolled out of sight. An attribute, because Vue rewrites the class. */
export const vRest = {
  mounted: (drawing: Element) => watcher.observe(drawing),
  unmounted: (drawing: Element) => watcher.unobserve(drawing),
}
