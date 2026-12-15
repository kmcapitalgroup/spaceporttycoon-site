/**
 * Hangar turntable: one of the game's rockets on a lit pedestal, dragged to rotate, with a
 * smooth swap animation (lowered into the floor, the next one rises) when the visitor picks another.
 */
import { THREE, loadModel, makeRenderer, softTexture, runWhileVisible, disposeScene } from './common.js'

export async function createHangar(canvas, { reduced = false } = {}) {
  const renderer = makeRenderer(canvas, { alpha: true })
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()

  scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x1a2236, 1.6))
  const key = new THREE.DirectionalLight(0xffe2c4, 3.2)
  key.position.set(6, 10, 8)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 14, bottom: -2, near: 1, far: 40 })
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x56d6ff, 2.4)
  rim.position.set(-8, 6, -6)
  scene.add(rim)
  const rim2 = new THREE.DirectionalLight(0xff7a1a, 1.4)
  rim2.position.set(7, 3, -8)
  scene.add(rim2)

  // Pedestal: dark disc with a glowing cyan ring, like the game's HUD.
  const ped = new THREE.Group()
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.8, 0.35, 64),
    new THREE.MeshStandardMaterial({ color: 0x18233a, metalness: 0.6, roughness: 0.35 }),
  )
  disc.position.y = -0.175
  disc.receiveShadow = true
  ped.add(disc)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.035, 8, 128), new THREE.MeshBasicMaterial({ color: 0x56d6ff }))
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.01
  ped.add(ring)
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ map: softTexture(128), color: 0x2a7bff, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.02
  ped.add(halo)
  scene.add(ped)

  const spin = new THREE.Group()
  scene.add(spin)

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200)
  let width = 0
  let height = 0
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (w === width && h === height) return
    width = w
    height = h
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  let current = null
  let incoming = null
  let swapT = 1
  let targetH = 7
  const holders = new Map()
  const get = async (id) => {
    if (holders.has(id)) return holders.get(id)
    const m = await loadModel(id)
    const box = new THREE.Box3().setFromObject(m)
    const h = box.max.y - box.min.y
    const s = 7 / h
    m.scale.setScalar(s)
    m.position.y = -box.min.y * s
    const holder = new THREE.Group()
    holder.add(m)
    holders.set(id, holder)
    return holder
  }

  // Drag to rotate (with inertia), idle auto-spin.
  let angle = 0.6
  let vel = 0.25
  let dragging = false
  let lastX = 0
  const down = (e) => {
    dragging = true
    lastX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!dragging) return
    const dx = e.clientX - lastX
    lastX = e.clientX
    angle += dx * 0.01
    vel = dx * 0.6
  }
  const up = () => {
    dragging = false
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  const frame = (dt) => {
    resize()
    if (!dragging) {
      vel += (0.35 - vel) * Math.min(1, dt * 1.5)
      angle += vel * dt
    }
    spin.rotation.y = angle
    if (swapT < 1) {
      swapT = Math.min(1, swapT + dt * 1.6)
      const e = swapT < 0.5 ? 0.5 - 0.5 * Math.cos(swapT * 2 * Math.PI) : 1
      if (current) current.position.y = -e * 8
      if (swapT >= 0.5 && incoming) {
        if (current) spin.remove(current)
        current = incoming
        incoming = null
        spin.add(current)
      }
      if (swapT >= 0.5 && current) {
        const k = (swapT - 0.5) * 2
        current.position.y = -8 * (1 - (1 - Math.pow(1 - k, 3)))
      }
    }
    const dist = width / Math.max(1, height) < 0.9 ? 22 : 18
    camera.position.set(0, 4.2, dist)
    camera.lookAt(0, targetH * 0.48, 0)
    renderer.render(scene, camera)
  }

  resize()
  const stop = reduced ? () => {} : runWhileVisible(canvas, frame)
  if (reduced) setTimeout(() => frame(0), 0)

  return {
    async show(id) {
      const h = await get(id)
      if (h === current) return
      h.position.y = -8
      if (!current) {
        current = h
        h.position.y = 0
        spin.add(h)
        if (reduced) frame(0)
        return
      }
      incoming = h
      swapT = 0
      if (reduced) {
        spin.remove(current)
        current = h
        h.position.y = 0
        spin.add(h)
        incoming = null
        swapT = 1
        frame(0)
      }
    },
    preload(ids) {
      ids.reduce((p, id) => p.then(() => get(id)), Promise.resolve()).catch(() => {})
    },
    dispose() {
      stop()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      disposeScene(scene)
      renderer.dispose()
    },
  }
}
