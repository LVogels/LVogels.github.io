<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { projects, zones } from './projects.js'

const emit = defineEmits(['open'])
const canvas = ref(null), ready = ref(false), failed = ref(false), id = ref('soc')
const tags = {}, pill = ref(null), host = ref(null)
const names = { ...Object.fromEntries(projects.map(p => [p.id, p.name])), earlier: 'Earlier projects', me: 'About me' }
const name = computed(() => names[id.value])
const tour = ['soc', 'bsides', 'hosting', 'ctf', 'homelab', 'portal', 'earlier', 'me']
let scene, timer

const place = (el, [x, y]) => {
  if (!el) return
  const half = el.offsetWidth / 2, w = host.value.clientWidth
  el.style.transform = `translate(${Math.min(Math.max(x, half + 4), w - half - 4) - half}px, ${y - el.offsetHeight / 2}px)`
}
const choose = next => { id.value = next; scene.select(next) }

onMounted(async () => {
  try {
    const { createScene } = await import('./scene.js')
    scene = createScene(canvas.value, {
      onPick: next => { clearInterval(timer); choose(next) },
      onFrame: at => { place(pill.value, at.pill); for (const z in zones) place(tags[z], at[z]) }
    })
    ready.value = true
    if (!scene.still) timer = setInterval(() => { if (!document.hidden) choose(tour[(tour.indexOf(id.value) + 1) % tour.length]) }, 3200)
  } catch { failed.value = true } // No WebGL: the project list below has everything
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div v-if="!failed" ref="host" class="scene" :class="{ ready }">
    <canvas ref="canvas" aria-hidden="true"></canvas>
    <span v-for="(label, z) in zones" :key="z" :ref="el => (tags[z] = el)" class="tag" :class="z">{{ label }}</span>
    <button ref="pill" class="pill" type="button" @click="emit('open', id)" @focus="clearInterval(timer)">{{ name }}</button>
  </div>
</template>

<style scoped>
.scene{position:relative;height:clamp(320px,48vw,640px);opacity:0;transition:opacity .6s}
.scene.ready{opacity:1}
canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y}
.tag,.pill{position:absolute;left:0;top:0;white-space:nowrap;font-weight:700}
.tag{font-size:17px;pointer-events:none;color:var(--c)}
.pill{min-height:44px;padding:8px 16px;border:0;border-radius:22px;background:#fff;color:#0a2430;font:700 15px var(--text);cursor:pointer;box-shadow:0 8px 24px #03141c99}
.pill:hover{background:var(--defend)}
</style>
