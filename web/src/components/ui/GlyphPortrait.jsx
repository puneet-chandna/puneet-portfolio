import { useEffect, useRef, useState } from 'react'
import { createGlyphScene, portraitText, DEFAULT_CHARS } from '../../lib/glyphScene'

const loadImage = src => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = reject
  image.src = src
})
const wide = () => window.innerWidth >= 720

// `scrollAway` lets the portrait sink back into the floor as soon as the page scrolls. It is for the top of the page.
// `sent` sends it upward, for the contact form.
export default function GlyphPortrait({ chars = '', rows = 128, shiftX = 0, shiftY = 0, scrollAway = false, sent = false }) {
  const ref = useRef(null)
  const live = useRef({})
  const [fallback, setFallback] = useState('')

  useEffect(() => { live.current.sent = sent; live.current.wake?.() }, [sent])
  useEffect(() => {
    live.current.chars = chars
    live.current.scene?.setChars(chars || DEFAULT_CHARS)
    live.current.wake?.()
  }, [chars])

  useEffect(() => {
    const canvas = ref.current
    const state = live.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 9, y: 9, turn: 0, tilt: 0, seen: 0 }
    let gone = false, frame, visible = false, last = 0, rez = 0, lift = 0, yaw = 0, pitch = 0, follow = 0, color

    const readColor = () => {
      const hex = getComputedStyle(canvas).getPropertyValue('--accent').trim()
      color = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255)
    }
    const target = () => {
      if (!scrollAway) return 1
      // The head is near the top, so it has to come apart faster than it scrolls out of view.
      // It looks flat a little before it lands, so aiming for 83% puts the visible end at about 69%.
      return Math.min(1, Math.max(0, 1 - window.scrollY / canvas.clientHeight / 0.83)) ** 1.35
    }
    const draw = now => {
      const step = Math.min((now - last) / 1000, 0.05)
      last = now
      if (still.matches) { rez = 1; lift = state.sent ? 1 : 0; yaw = pitch = 0 }
      else {
        const goal = target()
        // Rise at a steady pace, but follow the scroll closely once it is up.
        rez += Math.max(-step * 3, Math.min(step * 0.62, goal - rez))
        lift += Math.max(-step * 1.2, Math.min(step * 0.55, (state.sent ? 1 : 0) - lift))
        // Look at the pointer, or look around slowly when there is none, as on a phone.
        follow += ((pointer.seen && now - pointer.seen < 6000 ? 1 : 0) - follow) * Math.min(1, step * 2)
        const idle = [Math.sin(now / 2300) * 0.36, Math.sin(now / 3700) * 0.07]
        const ease = Math.min(1, step * 5)
        yaw += (pointer.turn * 0.45 * follow + idle[0] * (1 - follow) - yaw) * ease
        pitch += (pointer.tilt * 0.17 * follow + idle[1] * (1 - follow) - pitch) * ease
      }
      state.scene.draw({ rez, lift, time: now / 1000, turn: [yaw, pitch], pointer: [pointer.x, pointer.y], shift: wide() ? [shiftX, shiftY] : [0, 0], color })
    }
    const loop = now => { draw(now); frame = requestAnimationFrame(loop) }
    const wake = () => {
      cancelAnimationFrame(frame)
      if (!state.scene || !visible) return
      last = performance.now()
      if (still.matches) draw(last)
      else frame = requestAnimationFrame(loop)
    }
    const move = event => {
      if (event.pointerType === 'touch') return
      const box = canvas.getBoundingClientRect()
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1
      pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2
      pointer.turn = Math.max(-1, Math.min(1, pointer.x - (wide() ? shiftX : 0)))
      pointer.tilt = Math.max(-1, Math.min(1, pointer.y - (wide() ? shiftY : 0) - 0.2))
      pointer.seen = performance.now()
    }
    const recolor = () => { readColor(); wake() }
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake() })
    const resize = new ResizeObserver(() => { if (still.matches) wake() })

    readColor()
    Promise.all([loadImage('/puneet.webp'), loadImage('/puneet-relief.webp'), document.fonts.load('600 48px "Martian Mono Variable"').catch(() => {})]).then(([image, relief]) => {
      if (gone) return
      state.scene = createGlyphScene(canvas, image, relief, rows)
      if (!state.scene) return setFallback(portraitText(image))
      state.scene.setChars(state.chars || DEFAULT_CHARS)
      state.wake = wake
      view.observe(canvas)
      resize.observe(canvas)
    }).catch(() => {})
    const lost = event => { event.preventDefault(); cancelAnimationFrame(frame) }
    canvas.addEventListener('webglcontextlost', lost)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('phosphor', recolor)
    still.addEventListener('change', wake)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      view.disconnect()
      resize.disconnect()
      state.scene = state.wake = undefined
      canvas.removeEventListener('webglcontextlost', lost)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('phosphor', recolor)
      still.removeEventListener('change', wake)
    }
  }, [rows, scrollAway, shiftX, shiftY])

  return (
    <div className="portrait" role="img" aria-label="Portrait of Puneet Chandna drawn in text characters">
      {fallback ? <pre aria-hidden="true">{fallback}</pre> : <canvas ref={ref} />}
    </div>
  )
}
