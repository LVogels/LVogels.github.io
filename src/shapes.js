// Every shape is a small drawing. The dots take their place and size from it.
import portrait from './portrait.png?inline'

const S = 420
const board = (w = S, h = S) => {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  g.lineCap = g.lineJoin = 'round'
  return g
}
const grey = v => `rgb(${v},${v},${v})`
const stroke = (g, w, v, path) => { g.beginPath(); path(); g.lineWidth = w; g.strokeStyle = grey(v); g.stroke() }
const fill = (g, v, path) => { g.beginPath(); path(); g.fillStyle = grey(v); g.fill() }

const draw = {
  bug(g) {
    for (const s of [-1, 1]) {
      for (const [y, dy] of [[165, -50], [225, 0], [285, 55]]) stroke(g, 17, 190, () => { g.moveTo(210 + s * 60, y); g.lineTo(210 + s * 125, y + dy * 0.5); g.lineTo(210 + s * 160, y + dy + 22) })
      stroke(g, 13, 190, () => { g.moveTo(210 + s * 22, 92); g.quadraticCurveTo(210 + s * 34, 42, 210 + s * 72, 34) })
    }
    fill(g, 235, () => g.ellipse(210, 238, 84, 122, 0, 0, 7))
    fill(g, 150, () => g.ellipse(210, 106, 52, 38, 0, 0, 7))
    g.globalCompositeOperation = 'destination-out'
    stroke(g, 11, 0, () => { g.moveTo(210, 128); g.lineTo(210, 362) })
    stroke(g, 11, 0, () => { g.moveTo(130, 160); g.quadraticCurveTo(210, 128, 290, 160) })
    for (const [x, y] of [[172, 215], [248, 215], [178, 285], [242, 285]]) fill(g, 0, () => g.arc(x, y, 15, 0, 7))
  },
  eye(g) {
    stroke(g, 26, 225, () => { g.moveTo(22, 210); g.quadraticCurveTo(210, 12, 398, 210); g.quadraticCurveTo(210, 408, 22, 210) })
    fill(g, 120, () => g.arc(210, 210, 82, 0, 7))
    fill(g, 255, () => g.arc(210, 210, 44, 0, 7))
    g.globalCompositeOperation = 'destination-out'
    fill(g, 0, () => g.arc(230, 190, 14, 0, 7))
  },
  print(g) {
    for (let i = 0; i < 6; i++) {
      const r = 26 + i * 27
      stroke(g, 13, 140 + i * 20, () => {
        g.ellipse(210, 205, r, r * 1.12, 0, Math.PI * (1.02 - i * 0.012), Math.PI * (2.02 + (i % 2) * 0.12))
        g.lineTo(210 + r * 0.96, 235 + (5 - i) * 24 + (i % 2) * 24)
      })
      stroke(g, 13, 140 + i * 20, () => { g.moveTo(210 - r, 214); g.quadraticCurveTo(210 - r, 270 + i * 5, 210 - r * 0.72, 330 + (5 - i) * 9) })
    }
    stroke(g, 13, 255, () => { g.moveTo(210, 205); g.lineTo(208, 375) })
  },
  bell(g) {
    fill(g, 215, () => {
      g.moveTo(66, 306); g.quadraticCurveTo(108, 270, 108, 180); g.bezierCurveTo(108, 34, 312, 34, 312, 180)
      g.quadraticCurveTo(312, 270, 354, 306); g.closePath()
    })
    fill(g, 255, () => g.arc(210, 340, 34, 0, Math.PI))
    fill(g, 255, () => g.arc(210, 62, 21, 0, 7))
    for (const s of [-1, 1]) stroke(g, 14, 130, () => g.arc(210, 190, 176, s > 0 ? -0.6 : Math.PI - 0.15, s > 0 ? 0.15 : Math.PI + 0.6))
  },
  shield(g) {
    fill(g, 175, () => { g.moveTo(210, 18); g.quadraticCurveTo(290, 72, 374, 74); g.quadraticCurveTo(384, 304, 210, 402); g.quadraticCurveTo(36, 304, 46, 74); g.quadraticCurveTo(130, 72, 210, 18) })
    g.globalCompositeOperation = 'destination-out'
    stroke(g, 64, 0, () => { g.moveTo(132, 212); g.lineTo(190, 268); g.lineTo(290, 154) })
    g.globalCompositeOperation = 'source-over'
    stroke(g, 34, 255, () => { g.moveTo(132, 212); g.lineTo(190, 268); g.lineTo(290, 154) })
  },
  wall(g) {
    for (let r = 0; r < 7; r++) for (let c = -1; c < 4; c++) {
      const x = c * 112 + (r % 2 ? 56 : 0) + 6, l = Math.max(x, 6), w = Math.min(x + 102, 414) - l
      if (w > 8) { g.fillStyle = grey(90 + ((r * 37 + c * 71 + 200) % 150)); g.fillRect(l, 8 + r * 58, w, 48) }
    }
  },
  cubes(g) {
    const cube = (x, y, s) => {
      const h = s * 0.5, w = s * 0.87
      fill(g, 255, () => { g.moveTo(x, y - s); g.lineTo(x + w, y - h); g.lineTo(x, y); g.lineTo(x - w, y - h) })
      fill(g, 135, () => { g.moveTo(x - w, y - h + 8); g.lineTo(x - 4, y + 6); g.lineTo(x - 4, y + s); g.lineTo(x - w, y + h) })
      fill(g, 60, () => { g.moveTo(x + w, y - h + 8); g.lineTo(x + 4, y + 6); g.lineTo(x + 4, y + s); g.lineTo(x + w, y + h) })
    }
    cube(210, 112, 98); cube(118, 276, 98); cube(302, 276, 98)
  },
  flag(g) {
    stroke(g, 17, 255, () => { g.moveTo(66, 24); g.lineTo(66, 404) })
    for (let x = 84; x < 392; x += 2) {
      const a = (x - 84) / 308, y = Math.sin(a * 6.3) * 24 * (0.3 + a)
      g.fillStyle = grey(150 + 95 * Math.cos(a * 6.3)); g.fillRect(x, 44 + y, 3, 196)
    }
  }
}

// Even dot screen over the drawing, like print halftone
const sample = (g, count, height = 2) => {
  const { width: w, height: h } = g.canvas, px = g.getImageData(0, 0, w, h).data
  let area = 0
  for (let i = 3; i < px.length; i += 4) if (px[i] > 40) area++
  const step = Math.sqrt(area / count) * 1.02, dots = []
  for (let y = step / 2, r = 0; y < h; y += step * 0.87, r++) for (let x = (r % 2 ? step : step / 2); x < w; x += step * 1.15) {
    const i = ((y | 0) * w + (x | 0)) * 4, a = px[i + 3] / 255
    if (a > 0.15) dots.push([(x - w / 2) / h * height, (0.5 - y / h) * height, px[i] / 255 * a])
  }
  // shuffle in a fixed way, so dots fly from everywhere when a shape changes
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = dots.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [dots[i], dots[j]] = [dots[j], dots[i]] }
  const out = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const d = dots[i % dots.length]
    out.set([d[0], d[1], i < dots.length ? step / h * height : 0, d[2]], i * 4)
  }
  return out
}

export async function makeShapes(count) {
  const shapes = {}
  for (const name in draw) { const g = board(); draw[name](g); shapes[name] = sample(g, count) }
  const field = (shapes.field = new Float32Array(count * 4))
  for (let i = 0; i < count; i++) field.set([(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 2.4, i % 5 ? 0 : 0.012, Math.random()], i * 4)
  const img = new Image()
  img.src = portrait
  await img.decode()
  const g = board(img.width, img.height)
  g.drawImage(img, 0, 0)
  shapes.portrait = sample(g, count)
  for (let i = 3; i < count * 4; i += 4) shapes.portrait[i] = Math.pow(shapes.portrait[i], 0.72)
  shapes.sky = shapes.field
  return shapes
}
