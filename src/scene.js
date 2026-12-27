import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const HUE = { attack: 0xff8266, defend: 0x7fd8de, build: 0xf4d58d }
const CENTRE = { attack: [-2.35, -2.35], defend: [2.35, -2.35], build: [-2.35, 2.35], me: [2.35, 2.35] }

export function createScene(canvas, { onPick, onFrame }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-6, 6, 5, -5, 0.1, 60)
  camera.position.set(12, 11, 12)
  camera.lookAt(0, 0.35, 0)

  scene.add(new THREE.HemisphereLight(0xdff6ff, 0x0a2430, 2))
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.8)
  sun.position.set(3, 11, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 })
  sun.shadow.normalBias = 0.04
  scene.add(sun)

  const world = new THREE.Group()
  scene.add(world)
  const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra })
  const dark = mat(0x0c2a36), steel = mat(0xdce9ea), glowing = {}
  for (const z in HUE) glowing[z] = mat(HUE[z], { emissive: HUE[z], emissiveIntensity: 0.55 })
  const add = (to, geometry, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    to.add(m)
    return m
  }
  const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1))
  const pipe = (r, h) => new THREE.CylinderGeometry(r, r, h, 20)

  // Network segments
  for (const zone in CENTRE) {
    const [x, z] = CENTRE[zone]
    add(world, box(4, 0.3, 4, 0.14), mat(zone === 'me' ? 0x1d4d5c : 0x1a4657), x, -0.15, z)
    add(world, box(4.08, 0.08, 4.08, 0.04), zone === 'me' ? steel : glowing[zone], x, -0.34, z)
  }

  const machines = {}, lights = []
  const machine = (id, zone, dx, dz) => {
    const g = new THREE.Group()
    g.position.set(CENTRE[zone][0] + dx, 0, CENTRE[zone][1] + dz)
    g.userData = { id, zone }
    world.add(g)
    return (machines[id] = g)
  }
  const server = (g, zone, w, h, d, x = 0, z = 0) => {
    add(g, box(w, h, d), dark, x, h / 2, z)
    const rows = Math.max(1, Math.floor(h / 0.3))
    for (let i = 0; i < rows; i++) {
      const y = (i + 0.5) * (h / rows)
      add(g, box(w * 0.86, 0.17, 0.05, 0.02), steel, x, y, z + d / 2)
      for (const k of [0.3, 0.17]) lights.push(add(g, box(0.07, 0.07, 0.03, 0.01), glowing[zone].clone(), x + w * k, y, z + d / 2 + 0.035))
      add(g, box(0.05, 0.05, d * 0.7, 0.02), glowing[zone], x + w / 2, y, z)
    }
  }

  // Attack: two linked hosts and a flag
  let g = machine('bsides', 'attack', 0.35, -0.75)
  g.scale.setScalar(1.5)
  server(g, 'attack', 0.55, 0.8, 0.6, -0.4, -0.3)
  server(g, 'attack', 0.55, 0.45, 0.6, 0.4, 0.35)
  add(g, box(0.8, 0.07, 0.07, 0.03), glowing.attack, 0, 0.07, -0.3)
  add(g, box(0.07, 0.07, 0.6, 0.03), glowing.attack, 0.4, 0.07, -0.02)
  g = machine('ctf', 'attack', -0.75, 0.75)
  g.scale.setScalar(1.15)
  add(g, pipe(0.36, 0.14), dark, 0, 0.07, 0)
  add(g, pipe(0.04, 1.9), steel, 0, 1, 0)
  const cloth = new THREE.PlaneGeometry(0.95, 0.6, 14, 1)
  cloth.translate(0.475, 0, 0)
  const flag = add(g, cloth, mat(HUE.attack, { side: THREE.DoubleSide }), 0.03, 1.6, 0)

  // Defend: full rack, smaller rack behind a firewall wall
  g = machine('soc', 'defend', -0.55, -0.6)
  server(g, 'defend', 1.05, 2.1, 1, -0.55, 0)
  server(g, 'defend', 1.05, 1.5, 1, 0.65, 0)
  g = machine('homelab', 'defend', 0.75, 1)
  server(g, 'defend', 0.9, 0.9, 0.8, 0.1, -0.15)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++)
    add(g, box(0.36, 0.17, 0.14, 0.03), glowing.defend, -0.62 + c * 0.4 + (r % 2 ? 0.1 : 0), 0.09 + r * 0.19, 0.56)

  // Build: containers, a screen, three small blocks
  g = machine('hosting', 'build', -0.6, -0.7)
  const crate = (x, y, z, m) => {
    add(g, box(1.05, 0.55, 0.6, 0.03), m, x, y, z)
    for (let i = -3; i <= 3; i++) add(g, box(0.04, 0.46, 0.02, 0.01), dark, x + i * 0.14, y, z + 0.305)
  }
  const sand = mat(HUE.build)
  crate(-0.55, 0.275, 0, sand); crate(0.6, 0.275, 0, steel); crate(-0.55, 0.835, 0, steel); crate(0.6, 0.835, 0, sand); crate(0.02, 1.395, 0, sand)
  g = machine('portal', 'build', 0.95, 0.95)
  add(g, box(0.6, 0.07, 0.4, 0.03), steel, 0, 0.035, 0)
  add(g, box(0.1, 0.4, 0.08, 0.02), steel, 0, 0.22, 0)
  add(g, box(1.25, 0.85, 0.09, 0.04), dark, 0, 0.82, 0)
  add(g, box(1.13, 0.16, 0.02, 0.01), glowing.build, 0, 1.12, 0.05)
  for (const [x, y, w] of [[-0.3, 0.86, 0.5], [-0.3, 0.68, 0.5], [0.3, 0.77, 0.5]]) add(g, box(w, x > 0 ? 0.35 : 0.12, 0.02, 0.01), steel, x, y, 0.05)
  g = machine('earlier', 'build', -0.95, 0.95)
  add(g, box(0.55, 0.55, 0.55), sand, -0.3, 0.275, 0.1)
  add(g, new THREE.SphereGeometry(0.3, 28, 20), steel, 0.38, 0.3, 0.25)
  add(g, new THREE.ConeGeometry(0.32, 0.6, 4), glowing.build, 0.15, 0.3, -0.45)

  // My laptop, where every route starts
  const laptop = machine('me', 'me', 0, 0)
  add(laptop, box(1.9, 0.1, 1.25, 0.05), steel, 0, 0.06, 0.2)
  add(laptop, box(1.65, 0.02, 0.6, 0.01), dark, 0, 0.12, 0.05)
  const lid = new THREE.Group()
  lid.position.set(0, 0.1, -0.42)
  lid.rotation.x = -0.25
  laptop.add(lid)
  add(lid, box(1.9, 1.25, 0.08, 0.05), steel, 0, 0.63, 0)
  add(lid, box(1.76, 1.1, 0.02, 0.01), dark, 0, 0.64, 0.045)
  ;[['attack', 0.9], ['defend', 1.2], ['build', 0.6]].forEach(([z, w], i) =>
    add(lid, box(w, 0.1, 0.02, 0.01), glowing[z], -0.72 + w / 2, 0.95 - i * 0.26, 0.06))

  // Cables from the laptop to each segment, with packets travelling along them
  const routes = [
    ['defend', [[2.35, 1], [2.35, -0.5], [2.35, -1.6]]],
    ['build', [[1, 2.35], [-0.4, 2.35], [-1.2, 2.35]]],
    ['attack', [[1, 1], [0, 0], [-0.7, -0.7]]]
  ].map(([zone, pts]) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.06, z)))
    add(world, new THREE.TubeGeometry(curve, 40, 0.05, 8), glowing[zone])
    return [0, 0.5].map(offset => ({ curve, offset, mesh: add(world, box(0.2, 0.2, 0.2, 0.05), mat(0xffffff, { emissive: HUE[zone], emissiveIntensity: 0.5 })) }))
  }).flat()

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 8, 60), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8 }))
  ring.rotation.x = Math.PI / 2
  world.add(ring)

  let selected = 'soc', turn = 0, target = 0, visible = true, raf = 0, w = 1, h = 1
  const at = new THREE.Vector3()
  const project = (x, y, z) => {
    at.set(x, y, z).applyMatrix4(world.matrixWorld).project(camera)
    return [(at.x + 1) / 2 * w, (1 - at.y) / 2 * h]
  }
  const render = ms => {
    const t = still ? 0 : ms / 1000
    turn += (target - turn) * (still ? 1 : 0.08)
    world.rotation.y = turn + Math.sin(t * 0.35) * 0.07
    flag.rotation.y = -0.5
    const p = cloth.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6 - t * 5) * 0.09 * p.getX(i))
    p.needsUpdate = true
    cloth.computeVertexNormals()
    lights.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 3 + i * 1.9) > -0.2 ? 1 : 0.05 })
    for (const r of routes) r.curve.getPointAt((t * 0.28 + r.offset) % 1, r.mesh.position), (r.mesh.position.y = 0.16)
    for (const id in machines) {
      const m = machines[id], up = id === selected ? 0.22 : 0
      m.position.y += (up - m.position.y) * (still ? 1 : 0.14)
    }
    const s = machines[selected]
    ring.position.set(s.position.x, 0.04, s.position.z)
    world.updateMatrixWorld()
    renderer.render(scene, camera)
    onFrame({
      pill: project(s.position.x, selected === 'soc' ? 2.6 : 2.1, s.position.z),
      attack: project(-6.3, -0.3, -2.9), defend: project(5.6, -0.3, -2), build: project(-2, -0.3, 5.6)
    })
  }
  const loop = ms => { render(ms); raf = visible && !still ? requestAnimationFrame(loop) : 0 }
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop) }

  const sizes = new ResizeObserver(() => {
    w = canvas.clientWidth; h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const half = Math.max(6.5, 5.2 * w / h)
    Object.assign(camera, { left: -half, right: half, top: half * h / w, bottom: -half * h / w })
    camera.updateProjectionMatrix()
    wake()
  })
  sizes.observe(canvas)
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() })
  seen.observe(canvas)

  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2()
  const hit = e => {
    const b = canvas.getBoundingClientRect()
    mouse.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2)
    ray.setFromCamera(mouse, camera)
    let o = ray.intersectObjects(Object.values(machines), true)[0]?.object
    while (o && !o.userData.id) o = o.parent
    return o?.userData.id
  }
  let start = null
  canvas.addEventListener('pointerdown', e => { start = { x: e.clientX, turn: target, moved: false } })
  canvas.addEventListener('pointermove', e => {
    if (start) {
      const dx = e.clientX - start.x
      if (Math.abs(dx) > 6) start.moved = true
      if (start.moved) { target = Math.max(-0.7, Math.min(0.7, start.turn + dx * 0.006)); wake() }
    } else canvas.style.cursor = hit(e) ? 'pointer' : 'grab'
  })
  addEventListener('pointerup', e => {
    if (start && !start.moved && e.target === canvas) { const id = hit(e); if (id) onPick(id) }
    start = null
  })
  canvas.addEventListener('pointercancel', () => { start = null })

  return { select(id) { selected = id; wake() }, still }
}
