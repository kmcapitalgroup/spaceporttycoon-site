/**
 * Home hero: the game's launch pad (small_launchpad L3) at dusk, one of the game's rockets on it,
 * a looping countdown, ignition, liftoff and ascent followed by the camera, then the next rocket.
 * Everything is real-time (Three.js); the DOM overlay (countdown, telemetry) listens to onState.
 */
import { THREE, loadModel, makeRenderer, makeSky, makeStars, smokeTexture, softTexture, mulberry, runWhileVisible, disposeScene } from './common.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

/** Rockets shown in turn: game model, height on the pad (world units), plume width. */
const ROCKETS = [
  { id: 'rockets_cargo', key: 'cargo', height: 6, plume: 0.55 },
  { id: 'rockets_heavy', key: 'heavy', height: 6.6, plume: 1.25 },
  { id: 'rockets_mega', key: 'mega', height: 7.4, plume: 1.5 },
]
/** Launch mount on the pad model: centre of the flame trench and deck height. */
const MOUNT = new THREE.Vector3(-0.28, 2.0, 0.5)
/** Timeline of one cycle, seconds. */
const T = { countdown: 10, ignition: 7.6, liftoff: 10, leave: 19, cycle: 23 }

const SMOKE_N = 520
const FIRE_N = 160

export async function createHero(canvas, { onState = () => {}, reduced = false } = {}) {
  const renderer = makeRenderer(canvas)
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x2c3150, 30, 150)

  const sunDir = new THREE.Vector3(-0.75, 0.16, -0.62)
  const sky = makeSky({ top: '#040a1c', mid: '#1b3a6e', horizon: '#ff8a3d', ground: '#2c3150', sunDir })
  scene.add(sky)
  const stars = makeStars()
  stars.material.uniforms.uPx.value = renderer.getPixelRatio()
  scene.add(stars)

  // Light: warm low sun behind-left (rim light), cool sky fill, flame light during the burn.
  const hemi = new THREE.HemisphereLight(0xa8ccff, 0x4a3a28, 1.9)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xffb070, 3.2)
  sun.position.copy(sunDir).multiplyScalar(60)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 140 })
  sun.shadow.bias = -0.0008
  scene.add(sun)
  const fill = new THREE.DirectionalLight(0x9cc8ff, 1.7)
  fill.position.set(18, 10, 22)
  scene.add(fill)
  const flameLight = new THREE.PointLight(0xff8a2a, 0, 40, 1.6)
  scene.add(flameLight)

  // Ground: concrete apron fading into the dusk.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(220, 64),
    new THREE.MeshStandardMaterial({ color: 0x3b4352, roughness: 0.95, metalness: 0 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const pad = await loadModel('small_launchpad_l3')
  scene.add(pad)

  // Rockets (loaded in turn, the first one now).
  const rocketObjs = []
  const loadRocket = async (i) => {
    if (rocketObjs[i]) return rocketObjs[i]
    const def = ROCKETS[i]
    const m = await loadModel(def.id)
    const box = new THREE.Box3().setFromObject(m)
    const s = def.height / (box.max.y - box.min.y)
    m.scale.setScalar(s)
    const holder = new THREE.Group()
    m.position.y = -box.min.y * s
    holder.add(m)
    rocketObjs[i] = { holder, def }
    return rocketObjs[i]
  }
  let current = await loadRocket(0)
  let currentIndex = 0
  scene.add(current.holder)
  // Next rockets in the background, so the second cycle never waits.
  loadRocket(1).then(() => loadRocket(2)).catch(() => {})

  // Flame: two nested additive cones with flicker.
  const flameMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
    vertexShader: /* glsl */ `
      varying float vY; varying float vF; uniform float uTime;
      void main(){ vec3 p = position; vY = p.y + 0.5; // 1 at the nozzle, 0 at the tip
        p.xz *= 1.0 + 0.07 * sin(uTime*45.0 + p.y*9.0);
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        vec3 n = normalize(normalMatrix * normal);
        vF = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      varying float vY; varying float vF; uniform float uTime, uPower;
      void main(){
        float y = vY;
        float core = smoothstep(0.0, 0.85, y);
        float flick = 0.82 + 0.18 * sin(uTime*61.0 + y*24.0) * sin(uTime*17.0);
        vec3 hot = vec3(1.0, 0.96, 0.85);
        vec3 warm = vec3(1.0, 0.42, 0.06);
        vec3 col = mix(warm, hot, pow(y, 2.5) * pow(vF, 1.5));
        float a = core * pow(vF, 1.4) * flick * uPower;
        gl_FragColor = vec4(col * a * 2.2, a);
      }`,
  })
  const flame = new THREE.Group()
  const cone1 = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.12, 1, 28, 8, true), flameMat)
  flame.add(cone1)
  scene.add(flame)
  // Glow sprite at the nozzle.
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: softTexture(), color: 0xffa040, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }),
  )
  glow.scale.set(6, 6, 1)
  scene.add(glow)

  // Particles (smoke and fire), simulated on the CPU, drawn as point sprites.
  const rnd = mulberry(42)
  const makeSystem = (n, tex, additive) => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(n * 3)
    const size = new Float32Array(n)
    const alpha = new Float32Array(n)
    const tint = new Float32Array(n * 3)
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1))
    geo.setAttribute('aTint', new THREE.BufferAttribute(tint, 3))
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTex: { value: tex }, uScale: { value: 300 } }]),
      vertexShader: /* glsl */ `
        attribute float aSize; attribute float aAlpha; attribute vec3 aTint;
        varying float vAlpha; varying vec3 vTint; uniform float uScale;
        #include <fog_pars_vertex>
        void main(){ vAlpha = aAlpha; vTint = aTint;
          vec4 mvPosition = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = aSize * uScale / -mvPosition.z;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTex; varying float vAlpha; varying vec3 vTint;
        #include <fog_pars_fragment>
        void main(){ vec4 t = texture2D(uTex, gl_PointCoord);
          gl_FragColor = vec4(vTint, t.a * vAlpha);
          #include <fog_fragment>
        }`,
    })
    const pts = new THREE.Points(geo, mat)
    pts.frustumCulled = false
    const p = Array.from({ length: n }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, gs: 1 }))
    return { pts, geo, pos, size, alpha, tint, p, head: 0, mat }
  }
  const smoke = makeSystem(SMOKE_N, smokeTexture(), false)
  const fire = makeSystem(FIRE_N, softTexture(), true)
  scene.add(smoke.pts, fire.pts)

  const emit = (sys, o) => {
    const q = sys.p[sys.head]
    sys.head = (sys.head + 1) % sys.p.length
    Object.assign(q, o, { life: 0 })
  }

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000)
  // Bloom on large screens only (fill rate on phones).
  let composer = null
  let bloom = null
  if (!reduced && window.innerWidth >= 800) {
    composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.4, 0.9)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
  }
  const look = new THREE.Vector3()
  let scrollP = 0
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
    camera.fov = w / h < 0.8 ? 56 : 38
    // Desktop: the pad sits in the right half, the title in the left one.
    camera.filmGauge = 35
    camera.filmOffset = w / h < 0.8 ? 0 : -10.5
    // Phones: the pad in the upper half, above the title.
    if (w / h < 0.8) camera.setViewOffset(w, h, 0, h * 0.2, w, h)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    if (composer) {
      composer.setSize(w, h)
      bloom.setSize(w, h)
    }
  }

  let cycleT = reduced ? T.liftoff - 2.5 : 0 // reduced motion: a still frame before liftoff
  let lastPhase = ''
  let shake = 0

  const frame = (dt, time) => {
    resize()
    if (!reduced) cycleT += dt
    if (cycleT >= T.cycle) {
      cycleT = 0
      scene.remove(current.holder)
      currentIndex = (currentIndex + 1) % ROCKETS.length
      const next = rocketObjs[currentIndex]
      if (next) current = next
      else currentIndex = rocketObjs.indexOf(current)
      scene.add(current.holder)
    }
    const c = cycleT
    const def = current.def
    // Rocket motion: still, then a slow then fast climb.
    const tl = Math.max(0, c - T.liftoff)
    const alt = tl > 0 ? 0.55 * tl * tl + 0.05 * tl * tl * tl : 0
    current.holder.position.set(MOUNT.x, MOUNT.y + alt, MOUNT.z)
    current.holder.rotation.z = tl > 2 ? Math.min(0.12, (tl - 2) * 0.02) : 0 // gentle pitch-over

    // Engine power: ignition ramp at T-2.4, full at liftoff.
    let power = 0
    if (c > T.ignition) power = Math.min(1, (c - T.ignition) / 1.2)
    if (c > T.leave + 2) power = Math.max(0, 1 - (c - T.leave - 2) / 1.5)
    const nozzle = new THREE.Vector3(0, 0, 0).applyMatrix4(current.holder.matrixWorld)
    current.holder.updateMatrixWorld()
    nozzle.setFromMatrixPosition(current.holder.matrixWorld)

    const fl = 2.2 + 2.6 * power + Math.min(6, tl * 1.2)
    flame.position.copy(nozzle).add(new THREE.Vector3(0, -fl / 2 + 0.05, 0))
    flame.rotation.z = current.holder.rotation.z
    cone1.scale.set(def.plume, fl, def.plume)
    flameMat.uniforms.uTime.value = time
    flameMat.uniforms.uPower.value = power
    glow.position.copy(nozzle).add(new THREE.Vector3(0, -0.6, 0))
    glow.material.opacity = power * 0.55
    glow.scale.setScalar(3 + 2 * power * def.plume + Math.sin(time * 30) * 0.3)
    flameLight.position.copy(nozzle).add(new THREE.Vector3(0, -1.2, 0))
    flameLight.intensity = power * (26 + Math.sin(time * 37) * 6 + Math.sin(time * 23) * 4)

    // Emitters.
    if (!reduced) {
      // Venting wisps during the countdown.
      if (c < T.ignition && rnd() < dt * 18) {
        emit(smoke, { x: MOUNT.x + (rnd() - 0.5) * 0.6, y: MOUNT.y + 1 + rnd() * 3, z: MOUNT.z + 0.5, vx: 0.4 + rnd() * 0.3, vy: 0.25, vz: 0.2, s: 0.5, gs: 1.6, max: 3, a: 0.35, warm: 0 })
      }
      // Exhaust: fire at the nozzle, billows of smoke out of the flame trench while the rocket is low.
      if (power > 0.05) {
        const nFire = Math.floor(dt * 320 * power)
        for (let i = 0; i < nFire; i++) {
          emit(fire, { x: nozzle.x + (rnd() - 0.5) * def.plume, y: nozzle.y - 0.3, z: nozzle.z + (rnd() - 0.5) * def.plume, vx: (rnd() - 0.5) * 3, vy: -9 - rnd() * 7, vz: (rnd() - 0.5) * 3, s: 1.6 * def.plume + 0.8, gs: 1.2, max: 0.3 + rnd() * 0.25, a: 0.55 })
        }
        const ground = alt < 14
        const nSmoke = Math.floor(dt * (ground ? 120 : 40) * power)
        for (let i = 0; i < nSmoke; i++) {
          if (ground) {
            const ang = rnd() * Math.PI * 2
            const sp = 3 + rnd() * 6
            emit(smoke, { x: MOUNT.x + Math.cos(ang) * 1.5, y: 0.6 + rnd() * 1.2, z: MOUNT.z + Math.sin(ang) * 1.5, vx: Math.cos(ang) * sp, vy: 0.8 + rnd() * 1.8, vz: Math.sin(ang) * sp, s: 2.2, gs: 5.5, max: 4 + rnd() * 3, a: 0.75, warm: 1 })
          } else {
            emit(smoke, { x: nozzle.x + (rnd() - 0.5) * 0.6, y: nozzle.y - 1.5 - rnd() * 2, z: nozzle.z + (rnd() - 0.5) * 0.6, vx: (rnd() - 0.5) * 0.6, vy: -1.5, vz: (rnd() - 0.5) * 0.6, s: 1.6 + def.plume, gs: 3.5, max: 6 + rnd() * 3, a: 0.6, warm: 0.6 })
          }
        }
      }
    }

    // Update particles.
    const step = (sys, isFire) => {
      const { p, pos, size, alpha, tint } = sys
      for (let i = 0; i < p.length; i++) {
        const q = p[i]
        if (q.life >= q.max) {
          alpha[i] = 0
          continue
        }
        q.life += dt
        const k = q.life / q.max
        const drag = isFire ? 1 : Math.exp(-1.6 * dt)
        q.vx *= drag
        q.vz *= drag
        q.vy = isFire ? q.vy : q.vy * drag + 0.25 * dt
        q.x += q.vx * dt + (isFire ? 0 : 0.25 * dt) // light breeze
        q.y = Math.max(0.2, q.y + q.vy * dt)
        q.z += q.vz * dt
        pos[i * 3] = q.x
        pos[i * 3 + 1] = q.y
        pos[i * 3 + 2] = q.z
        size[i] = q.s * (1 + q.gs * k)
        alpha[i] = (isFire ? (1 - k) : Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k * 0.4)) * (q.a ?? 0.7)
        if (isFire) {
          tint[i * 3] = 1
          tint[i * 3 + 1] = 0.55 + 0.4 * (1 - k)
          tint[i * 3 + 2] = 0.2 * (1 - k)
        } else {
          // smoke lit by the flame near the pad, otherwise by the dusk
          const nearFlame = (q.warm || 0) * power * Math.max(0, 1 - Math.hypot(q.x - nozzle.x, q.y - nozzle.y, q.z - nozzle.z) / 12)
          tint[i * 3] = 0.78 + 0.5 * nearFlame
          tint[i * 3 + 1] = 0.76 + 0.22 * nearFlame
          tint[i * 3 + 2] = 0.82 - 0.2 * nearFlame
        }
      }
      sys.geo.attributes.position.needsUpdate = true
      sys.geo.attributes.aSize.needsUpdate = true
      sys.geo.attributes.aAlpha.needsUpdate = true
      sys.geo.attributes.aTint.needsUpdate = true
      sys.mat.uniforms.uScale.value = height * 0.9
    }
    step(smoke, false)
    step(fire, true)

    // Camera: low and wide during the countdown, slow orbit; follows the ascent.
    const narrow = width / Math.max(1, height) < 0.8
    const orbit = -0.55 + Math.sin(time * 0.05) * 0.12 + scrollP * 0.25
    const dist = (narrow ? 26 : 19) + scrollP * 8
    const follow = Math.min(alt, 120)
    const camH = 3.2 + follow * 0.35 + scrollP * 6
    camera.position.set(MOUNT.x + Math.sin(orbit) * dist, camH, MOUNT.z + Math.cos(orbit) * dist)
    look.set(MOUNT.x, (narrow ? 5.2 : 5.4) + follow * 0.92, MOUNT.z)
    shake = power > 0 && alt < 30 ? power * (1 - alt / 30) * 0.12 : 0
    if (shake) {
      camera.position.x += (rnd() - 0.5) * shake
      camera.position.y += (rnd() - 0.5) * shake
    }
    camera.lookAt(look)

    sky.material.uniforms.uTime.value = time
    stars.material.uniforms.uTime.value = time
    if (composer) composer.render(dt)
    else renderer.render(scene, camera)

    // State for the overlay.
    let phase = 'count'
    if (c >= T.ignition) phase = 'ignition'
    if (c >= T.liftoff) phase = 'liftoff'
    if (c >= T.leave) phase = 'orbit'
    const tMinus = c < T.liftoff ? Math.max(0, Math.ceil(T.liftoff - c)) : Math.floor(c - T.liftoff)
    const speed = tl > 0 ? (1.1 * tl + 0.15 * tl * tl) * 140 : 0 // km/h, stylised
    onState({ phase, tMinus, alt: alt * 18, speed, rocket: def.key, changed: phase !== lastPhase })
    lastPhase = phase
  }

  resize()
  const stop = reduced ? (frame(0, 0), () => {}) : runWhileVisible(canvas, frame)
  const ro = new ResizeObserver(() => reduced && frame(0, 0))
  ro.observe(canvas)

  return {
    /** Test hook: jump to a time of the cycle (seconds). */
    seek(t) {
      cycleT = t
    },
    setScroll(p) {
      scrollP = Math.max(0, Math.min(1, p))
    },
    dispose() {
      stop()
      ro.disconnect()
      disposeScene(scene)
      renderer.dispose()
    },
  }
}
