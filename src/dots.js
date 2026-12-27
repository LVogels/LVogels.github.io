// The moving dots behind the page: plain WebGL, no 3D library needed.
import { makeShapes } from './shapes.js'

const VERT = `
attribute vec4 a, b; attribute float r;
uniform vec4 pa, pb; uniform vec2 size, mouse; uniform float mixer, time, dpr, wob;
varying float shade, fade;
void main() {
  float e = smoothstep(r * .45, r * .45 + .55, mixer), arc = sin(e * 3.1416);
  vec2 A = pa.xy + a.xy * vec2(1., -1.) * pa.z, B = pb.xy + b.xy * vec2(1., -1.) * pb.z;
  vec2 p = mix(A, B, e);
  float t = r * 40. + e * 5.;
  p += arc * size.y * (.1 + .22 * fract(r * 17.)) * vec2(cos(t), sin(t));
  p += wob * vec2(sin(time * 1.3 + p.y * .012), cos(time * 1.1 + p.x * .012)) * size.y * .0035;
  vec2 d = p - mouse; float l = length(d), reach = size.y * .15;
  p += d / max(l, 1.) * pow(max(0., 1. - l / reach), 2.) * reach * .55;
  shade = mix(a.w, b.w, e);
  float cell = mix(a.z * pa.z, b.z * pb.z, e) + arc * 1.2;
  gl_Position = vec4(p / size * 2. * vec2(1., -1.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = cell * dpr * (.34 + .78 * sqrt(shade));
  fade = mix(pa.w, pb.w, e);
}`
const FRAG = `
precision mediump float;
varying float shade, fade; uniform vec3 low, high;
void main() {
  float l = length(gl_PointCoord - .5);
  float m = smoothstep(.5, .36, l) * fade;
  gl_FragColor = vec4(mix(low, high, smoothstep(.3, .95, shade)) * m, m);
}`
const BLUE = [[0, 0.42, 0.72], [0.82, 0.94, 1]], AMBER = [[0.62, 0.36, 0], [1, 0.8, 0.36]]
const amber = { bug: 1, field: 1, flag: 1 }

// Where each shape sits: centre x, centre y, half height (parts of the screen), strength
const wide = { portrait: [0.73, 0.55, 0.47, 1], field: [0.5, 0.5, 0.5, 0.55], sky: [0.5, 0.5, 0.5, 0.7], flag: [0.75, 0.5, 0.33, 1], cubes: [0.74, 0.5, 0.36, 1], wall: [0.74, 0.5, 0.33, 1], other: [0.74, 0.5, 0.33, 1] }
const tall = { portrait: [0.5, 0.33, 0.32, 1], field: [0.5, 0.5, 0.5, 0.45], sky: [0.5, 0.5, 0.5, 0.6], cubes: [0.5, 0.24, 0.16, 1], other: [0.5, 0.31, 0.21, 1] }

export async function startDots(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return () => {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const phone = innerWidth < 760, count = phone ? 6500 : 15000
  const shapes = await makeShapes(count)

  const program = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, type === gl.FRAGMENT_SHADER ? src : 'precision highp float;' + src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    gl.attachShader(program, s)
  }
  gl.linkProgram(program); gl.useProgram(program)
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const u = Object.fromEntries(['pa', 'pb', 'size', 'mouse', 'mixer', 'time', 'dpr', 'wob', 'low', 'high'].map(n => [n, gl.getUniformLocation(program, n)]))
  const buffers = {}
  const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b }
  for (const n in shapes) buffers[n] = buffer(shapes[n])
  const attr = (name, b, n) => { const l = gl.getAttribLocation(program, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0) }
  attr('r', buffer(Float32Array.from({ length: count }, () => Math.random())), 1)

  let W, H, dpr, marks = [], covers = [], at = 0, goal = 0, raf = 0, mouse = [-9999, -9999], aim = mouse
  const measure = () => {
    W = innerWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75)
    canvas.width = W * dpr; canvas.height = H * dpr
    gl.viewport(0, 0, canvas.width, canvas.height)
    const box = el => { const b = el.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY] }
    marks = [...document.querySelectorAll('[data-shape]')].map(el => { const [t, b] = box(el); return { shape: el.dataset.shape, y: (t + b) / 2 } })
    covers = [...document.querySelectorAll('[data-cover]')].map(box)
    aimFor(); wake()
  }
  const aimFor = () => {
    const c = scrollY + H / 2
    let i = marks.findIndex(m => m.y > c)
    if (i < 0) goal = marks.length - 1
    else if (i === 0) goal = 0
    else goal = i - 1 + (c - marks[i - 1].y) / (marks[i].y - marks[i - 1].y)
  }
  const place = name => {
    const set = W < 760 || W < H * 0.9 ? tall : wide, [x, y, s, o] = set[name] || set.other
    return [x * W, y * H, (set === wide ? s * Math.min(H, W * 0.72) : s * Math.min(H, W * 1.75)), o]
  }
  const paint = ms => {
    if (still || Math.abs(goal - at) > 1.6) at = goal
    else at += (goal - at) * 0.11
    const i = Math.min(Math.floor(at), marks.length - 1), j = Math.min(i + 1, marks.length - 1), f = at - i
    const A = marks[i].shape, B = marks[j].shape, k = Math.min(1, Math.max(0, (f - 0.22) / 0.56))
    mouse = mouse[0] < -999 ? aim : mouse.map((v, n) => v + (aim[n] - v) * 0.15)
    attr('a', buffers[A], 4); attr('b', buffers[B], 4)
    const pa = place(A), pb = place(B)
    gl.uniform4f(u.pa, pa[0], pa[1], pa[2], pa[3]); gl.uniform4f(u.pb, pb[0], pb[1], pb[2], pb[3])
    gl.uniform2f(u.size, W, H); gl.uniform2f(u.mouse, mouse[0], mouse[1])
    gl.uniform1f(u.mixer, k); gl.uniform1f(u.time, still ? 0 : ms / 1000); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.wob, still ? 0 : 1)
    const ca = amber[A] ? AMBER : BLUE, cb = amber[B] ? AMBER : BLUE
    ;['low', 'high'].forEach((n, c) => gl.uniform3fv(u[n], ca[c].map((v, q) => v + (cb[c][q] - v) * k)))
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.POINTS, 0, count)
  }
  const hidden = () => document.hidden || covers.some(([t, b]) => t <= scrollY && b >= scrollY + H)
  const loop = ms => { raf = 0; if (hidden()) return; paint(ms); if (!still) raf = requestAnimationFrame(loop) }
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop) }

  const sizes = new ResizeObserver(measure)
  sizes.observe(document.body)
  addEventListener('resize', measure)
  addEventListener('scroll', () => { aimFor(); wake() }, { passive: true })
  document.addEventListener('visibilitychange', wake)
  if (!phone && !still) {
    addEventListener('pointermove', e => { aim = [e.clientX, e.clientY] }, { passive: true })
    document.documentElement.addEventListener('pointerleave', () => { aim = mouse = [-9999, -9999] })
  }
  measure(); at = goal
}
