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

/**
 * Subtle 3D tilt toward the pointer for every [data-tilt] element of the root (fine pointers only).
 * @param {import('vue').Ref<HTMLElement | null>} root
 */
export function useTilt(root) {
  /** @type {Array<() => void>} */
  const offs = []
  onMounted(() => {
    if (!root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return
    for (const el of root.value.querySelectorAll('[data-tilt]')) {
      const h = /** @type {HTMLElement} */ (el)
      const move = (/** @type {PointerEvent} */ e) => {
        const r = h.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        h.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`
        h.style.setProperty('--gx', `${(x + 0.5) * 100}%`)
        h.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
      }
      const leave = () => {
        h.style.transform = ''
      }
      h.addEventListener('pointermove', move)
      h.addEventListener('pointerleave', leave)
      offs.push(() => {
        h.removeEventListener('pointermove', move)
        h.removeEventListener('pointerleave', leave)
      })
    }
  })
  onBeforeUnmount(() => offs.forEach((f) => f()))
}

/**
 * Counts every [data-count] element of the root up to its value once visible.
 * @param {import('vue').Ref<HTMLElement | null>} root
 */
export function useCountUp(root) {
  /** @type {IntersectionObserver | null} */
  let io = null
  onMounted(() => {
    if (!root.value) return
    const els = Array.from(root.value.querySelectorAll('[data-count]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    for (const el of els) el.textContent = '0'
    io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue
        io && io.unobserve(e.target)
        const el = /** @type {HTMLElement} */ (e.target)
        const to = Number(el.dataset.count || 0)
        const t0 = performance.now()
        const step = (/** @type {number} */ now) => {
          const k = Math.min(1, (now - t0) / 1400)
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))))
          if (k < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.5 })
    els.forEach((el) => io && io.observe(el))
  })
  onBeforeUnmount(() => io && io.disconnect())
}
