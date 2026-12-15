/**
 * Shared Three.js helpers for the 3D scenes of the home page (client only: imported dynamically).
 * Models are the game's own GLB files, compressed for the web (meshopt + WebP textures, public/media/3d).
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { asset } from '../config.js'

export { THREE }

let loader = null
const cache = new Map()

/** @param {string} name file stem in public/media/3d */
export function loadModel(name) {
  if (!loader) {
    loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
  }
  if (!cache.has(name)) {
    cache.set(
      name,
      loader.loadAsync(asset(`/media/3d/${name}.glb`)).then((g) => {
        g.scene.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true
            o.receiveShadow = true
            const m = o.material
            if (m && m.map) m.map.anisotropy = 4
          }
        })
        return g.scene
      }),
    )
  }
  return cache.get(name).then((s) => s.clone(true))
}

/** Renderer tuned for the page: ACES, sRGB, capped pixel ratio (battery and fill rate on phones). */
export function makeRenderer(canvas, { alpha = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' })
  r.outputColorSpace = THREE.SRGBColorSpace
  r.toneMapping = THREE.ACESFilmicToneMapping
  r.toneMappingExposure = 1.05
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2))
  r.shadowMap.enabled = true
  r.shadowMap.type = THREE.PCFShadowMap
  return r
}

/** Vertical gradient sky dome with a sun glow, stars fading in toward the zenith. */
export function makeSky({ top = '#050b1d', mid = '#173a6b', horizon = '#ff9a4a', ground = '#2c3150', sunDir = new THREE.Vector3(-0.6, 0.12, -0.8) } = {}) {
  const geo = new THREE.SphereGeometry(400, 48, 24)
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(top) },
      uMid: { value: new THREE.Color(mid) },
      uHor: { value: new THREE.Color(horizon) },
      uSun: { value: sunDir.clone().normalize() },
      uGround: { value: new THREE.Color(ground) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w; // always behind
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uMid, uHor, uSun, uGround; uniform float uTime;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 col = mix(uHor, uMid, smoothstep(-0.02, 0.22, h));
        col = mix(col, uTop, smoothstep(0.2, 0.75, h));
        float s = max(dot(vDir, uSun), 0.0);
        col += uHor * (pow(s, 6.0) * 0.55 + pow(s, 64.0) * 0.9);
        col = mix(col, uGround, smoothstep(0.035, -0.01, h));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return mesh
}

/** Soft round sprite texture (smoke, glow). */
export function softTexture(size = 64) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.4, 'rgba(255,255,255,0.55)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Puffy smoke sprite: a few overlapping blobs, so billowing clouds do not look like discs. */
export function smokeTexture(size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const rnd = mulberry(7)
  for (let i = 0; i < 9; i++) {
    const x = size * (0.3 + rnd() * 0.4)
    const y = size * (0.3 + rnd() * 0.4)
    const r = size * (0.18 + rnd() * 0.22)
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, 'rgba(255,255,255,0.55)')
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, size, size)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function mulberry(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Runs `frame(dt, t)` while the canvas is on screen and the tab visible; returns a stop function. */
export function runWhileVisible(el, frame) {
  let raf = 0
  let visible = true
  let last = performance.now()
  let t = 0
  const loop = (now) => {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    frame(dt, t)
    if (visible && !document.hidden) raf = requestAnimationFrame(loop)
  }
  const kick = () => {
    if (!raf && visible && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
  }
  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting
    kick()
  })
  io.observe(el)
  const onVis = () => kick()
  document.addEventListener('visibilitychange', onVis)
  kick()
  return () => {
    io.disconnect()
    document.removeEventListener('visibilitychange', onVis)
    if (raf) cancelAnimationFrame(raf)
  }
}

export function disposeScene(scene) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose()
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []
    for (const m of ms) {
      for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose()
      m.dispose()
    }
  })
}

/** Twinkling star field: tiny points on a dome, brighter toward the zenith. */
export function makeStars(n = 1800, radius = 380, seed = 3) {
  const rnd = mulberry(seed)
  const pos = new Float32Array(n * 3)
  const mag = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const y = 0.08 + rnd() * 0.92
    const a = rnd() * Math.PI * 2
    const r = Math.sqrt(1 - y * y)
    pos.set([Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius], i * 3)
    mag[i] = Math.pow(rnd(), 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aMag', new THREE.BufferAttribute(mag, 1))
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aMag; uniform float uTime, uPx; varying float vA;
      void main(){
        vec3 d = normalize(position);
        float tw = 0.65 + 0.35 * sin(uTime * (1.5 + aMag * 3.0) + position.x);
        vA = (0.25 + 0.75 * aMag) * tw * smoothstep(0.05, 0.45, d.y);
        gl_PointSize = (1.0 + 2.2 * aMag) * uPx;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c);
        float a = smoothstep(0.5, 0.0, d) * vA; gl_FragColor = vec4(vec3(0.9,0.95,1.0) * a, a); }`,
  })
  const pts = new THREE.Points(geo, mat)
  pts.frustumCulled = false
  pts.renderOrder = -9
  return pts
}
