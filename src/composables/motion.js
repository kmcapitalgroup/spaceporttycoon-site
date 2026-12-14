import { onMounted, onBeforeUnmount } from 'vue'

/**
 * Adds "is-in" to every [data-reveal] element of the root once it scrolls into view.
 * Without IntersectionObserver or with reduced motion, everything is shown at once.
 * @param {import('vue').Ref<HTMLElement | null>} root
 */
export function useReveal(root) {
  /** @type {IntersectionObserver | null} */
  let io = null
  onMounted(() => {
    const els = root.value ? Array.from(root.value.querySelectorAll('[data-reveal]')) : []
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    document.documentElement.classList.add('reveal-ready')
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io && io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io && io.observe(el))
  })
  onBeforeUnmount(() => io && io.disconnect())
}
