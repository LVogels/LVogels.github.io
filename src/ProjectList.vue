<script setup>
import { computed, ref } from 'vue'
import { projects, zones } from './projects.js'

const open = defineModel({ type: String })
const filter = ref('all')
const shown = computed(() => projects.filter(p => filter.value === 'all' || p.zone === filter.value))
const setFilter = z => { filter.value = z; open.value = shown.value[0].id }
// Jumping here from the 3D scene: open the row at once, so the scroll lands on the right spot
const jump = ref(false)
defineExpose({ reveal: id => { jump.value = true; filter.value = 'all'; open.value = id; setTimeout(() => { jump.value = false }, 900) } })
</script>

<template>
  <div class="filters" role="group" aria-label="Filter projects">
    <button v-for="(label, z) in { all: 'All', ...zones }" :key="z" type="button" :class="z" :aria-pressed="filter === z" @click="setFilter(z)">{{ label }}</button>
  </div>
  <TransitionGroup name="move" tag="div" class="list" :class="{ jump }">
    <article v-for="p in shown" :id="p.id" :key="p.id" :class="[p.zone, { open: open === p.id }]">
      <h3><button type="button" :aria-expanded="open === p.id" :aria-controls="p.id + '-more'" @click="open = open === p.id ? '' : p.id">
        <span class="name">{{ p.name }}</span><span class="state">{{ p.state }}</span><span class="plus" aria-hidden="true"></span>
      </button></h3>
      <div :id="p.id + '-more'" class="more" :inert="open !== p.id"><div>
        <div class="body">
          <div><p v-for="t in p.text" :key="t">{{ t }}</p></div>
          <ul><li v-for="t in p.tools" :key="t">{{ t }}</li></ul>
        </div>
      </div></div>
    </article>
  </TransitionGroup>
</template>

<style scoped>
.filters{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.filters button{min-height:44px;padding:8px 20px;border-radius:22px;border:2px solid var(--c,#fff);background:none;color:var(--c,#fff);font:700 16px var(--text);cursor:pointer}
.filters button[aria-pressed=true]{background:var(--c,#fff);color:#0a2430}
.list{margin-top:32px;position:relative}
article{border-radius:14px;margin-bottom:8px;transition:background .3s,color .3s;background:var(--panel)}
article.open{background:var(--c);color:#0a2430}
h3{font:inherit}
h3 button{display:grid;grid-template-columns:minmax(0,1fr) auto 24px;gap:4px 24px;align-items:center;width:100%;text-align:left;padding:20px clamp(18px,3vw,32px);background:none;border:0;color:inherit;cursor:pointer;border-radius:14px}
.name{font:750 clamp(21px,3vw,32px)/1.15 var(--display);letter-spacing:-.01em}
article:not(.open) h3 button:hover .name{color:var(--c)}
.state{font:500 15px/1.4 var(--text)}
.plus{width:24px;height:24px;background:linear-gradient(currentColor,currentColor) center/18px 3px no-repeat,linear-gradient(currentColor,currentColor) center/3px 18px no-repeat;transition:transform .3s}
.open .plus{transform:rotate(45deg)}
.more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s ease}.open .more{grid-template-rows:1fr}.jump .more,.jump .move-move{transition:none!important}.more>div{overflow:hidden}
.body{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,4fr);gap:20px 48px;padding:4px clamp(18px,3vw,32px) 28px}
.body p+p{margin-top:12px}
ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px;align-content:start}
li{background:#0a2430;color:#fff;border-radius:6px;padding:5px 12px;font-size:15px;font-weight:600}
.move-move,.move-enter-active,.move-leave-active{transition:transform .35s,opacity .25s}.move-enter-from,.move-leave-to{opacity:0}.move-leave-active{position:absolute;width:100%}
@media(max-width:700px){h3 button{grid-template-columns:minmax(0,1fr) 24px}.state{grid-row:2}.plus{grid-area:1/2/3}.body{grid-template-columns:minmax(0,1fr)}}
</style>
