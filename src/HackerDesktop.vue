<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const files = {
  'bsides.txt': ["BSides Limburg CTF challenge, in progress", "I'm designing an original Linux challenge about network pivoting for the conference CTF. How it works stays secret until people have played it."],
  'ctf.txt': ['1st out of 11 teams at the ANNACON CTF.', 'Also played: ANNACON Command and Conquer, Belgian Cyber Security Challenge.', 'Practice: TryHackMe, as LUc3Ll1.'],
  'tools.txt': ['Nmap, Burp Suite, Wireshark, Hashcat, John the Ripper']
}
const commands = {
  help: () => ['Try: whoami, ls, cat <file>, tools, contact, clear', 'One file is hidden. You know how to find it.'],
  whoami: () => ['len, third-year ethical hacking student at Thomas More, Geel'],
  ls: a => [(a.some(x => /^-\w*a/.test(x)) ? '.flag  ' : '') + Object.keys(files).join('  ')],
  tools: () => files['tools.txt'],
  contact: () => ['linkedin.com/in/len-vogels'],
  pwd: () => ['/home/len/attack'],
  sudo: () => ['Not without written permission.'],
  cat: ([f]) => !f ? ['cat: which file? Try ls'] : f === '.flag' ? ['flag{always_ask_permission_first}', 'Nice find. Mention it when you message me.'] : files[f] || [`cat: ${f}: No such file`]
}
const log = ref([{ cmd: 'whoami', out: commands.whoami() }, { cmd: 'ls', out: commands.ls([]) }, { cmd: 'help', out: commands.help() }])
const typed = ref(''), body = ref(null), past = []
let back = 0
const run = async line => {
  const [cmd, ...args] = line.trim().split(/\s+/)
  if (cmd) {
    past.push(line); back = past.length
    if (cmd === 'clear') log.value = []
    else log.value.push({ cmd: line, out: Object.hasOwn(commands, cmd) ? commands[cmd](args) : [`${cmd}: command not found. Try help`] })
  }
  typed.value = ''
  await nextTick()
  body.value.scrollTop = body.value.scrollHeight
}
const recall = d => { back = Math.min(past.length, Math.max(0, back + d)); typed.value = past[back] || '' }

// Tiling: every new window splits the space of the last one, as in a tiling window manager
const names = ['terminal', 'bsides', 'scoreboard']
const layouts = [
  [[0, 0, 100, 100]],
  [[0, 0, 50, 100], [50, 0, 50, 100]],
  [[0, 0, 50, 100], [50, 0, 50, 48], [50, 48, 50, 52]]
]
const stage = ref(null), count = ref(3), zoom = ref(0), active = ref(0), full = ref(-1), clock = ref('')
const rect = i => {
  const [x, y, w, h] = full.value === i ? [0, 0, 100, 100] : layouts[count.value - 1][i] || [50, 50, 50, 50]
  return { left: x + '%', top: y + '%', width: w + '%', height: h + '%' }
}
const state = i => ({ active: active.value === i, gone: i >= count.value, full: full.value === i, tab: active.value === i })
const toggle = i => { full.value = full.value === i ? -1 : i; active.value = i }

const onScroll = () => {
  if (innerWidth < 760) { count.value = 3; return }
  const b = stage.value.getBoundingClientRect(), p = -b.top / (b.height - innerHeight)
  zoom.value = Math.min(1, Math.max(0, 1 - b.top / innerHeight))
  const n = p < 0.15 ? 1 : p < 0.42 ? 2 : 3
  if (n !== count.value) { count.value = n; full.value = -1 }
}
const scale = computed(() => ({ '--z': zoom.value }))
let timer
onMounted(() => {
  const tick = () => { clock.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  tick(); timer = setInterval(tick, 10000)
  onScroll(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll)
})
onBeforeUnmount(() => { clearInterval(timer); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll) })
</script>

<template>
  <div ref="stage" class="stage">
    <div class="screen" :style="scale">
      <div class="bar">
        <div class="spaces"><button v-for="(n, i) in names" :key="n" type="button" :aria-pressed="active === i" @click="active = i; full = -1">{{ n }}</button></div>
        <span class="where">len@attack</span><span class="time">{{ clock }}</span>
      </div>
      <div class="tiles">
        <section class="win term" :class="state(0)" :style="rect(0)" aria-label="Terminal" @pointerdown="active = 0">
          <header><span>~/attack</span><button type="button" :aria-label="full === 0 ? 'Restore window' : 'Maximise window'" @click="toggle(0)"></button></header>
          <div ref="body" class="body" @click="$refs.input.focus({ preventScroll: true })">
            <div role="log">
              <div v-for="(l, i) in log" :key="i" class="line"><p><b>$</b> {{ l.cmd }}</p><p v-for="o in l.out" :key="o" class="out">{{ o }}</p></div>
            </div>
            <form @submit.prevent="run(typed)"><label for="cmd">$</label><input id="cmd" ref="input" v-model="typed" aria-label="Type a command" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type a command" @keydown.up.prevent="recall(-1)" @keydown.down.prevent="recall(1)"></form>
          </div>
          <div class="keys"><button v-for="c in ['cat bsides.txt', 'cat ctf.txt', 'tools', 'ls -a']" :key="c" type="button" @click="run(c)">{{ c }}</button></div>
        </section>

        <section class="win" :class="state(1)" :style="rect(1)" aria-label="BSides Limburg challenge" @pointerdown="active = 1">
          <header><span>bsides.md</span><button type="button" :aria-label="full === 1 ? 'Restore window' : 'Maximise window'" @click="toggle(1)"></button></header>
          <div class="body big"><h3>I'm building a CTF challenge for BSides Limburg</h3>
            <p>An original Linux challenge about network pivoting, for the conference CTF. How it works stays secret until people have played it.</p><p class="dim">In progress</p></div>
        </section>

        <section class="win" :class="state(2)" :style="rect(2)" aria-label="Scoreboard" @pointerdown="active = 2">
          <header><span>annacon</span><button type="button" :aria-label="full === 2 ? 'Restore window' : 'Maximise window'" @click="toggle(2)"></button></header>
          <div class="body"><div class="teams" role="img" aria-label="First out of 11 teams"><i v-for="n in 11" :key="n"></i></div>
            <p><b>1st of 11 teams</b></p><p class="dim">Also played: ANNACON Command and Conquer, and the Belgian Cyber Security Challenge.</p>
            <p><a href="https://tryhackme.com/p/LUc3Ll1">TryHackMe profile</a></p></div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stage{height:240vh;overflow-x:clip;position:relative;font-family:var(--mono)}
.screen{position:sticky;top:0;height:100vh;padding:10px;display:flex;flex-direction:column;gap:6px;transform:scale(calc(.8 + .2*var(--z,1)));border-radius:calc(28px*(1 - var(--z,1)));background:rgb(255 182 39/.05);outline:1px solid rgb(255 182 39/calc(.5*(1 - var(--z,1))))}
.bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font-size:14px;color:var(--amber)}
.bar .time{text-align:right}.spaces{display:flex;gap:4px}
.bar button{font:inherit;color:var(--mist);background:none;border:0;min-height:36px;padding:4px 12px;cursor:pointer}.bar button:hover{color:var(--amber)}.bar button[aria-pressed=true]{background:var(--amber);color:var(--night);font-weight:700}
.tiles{position:relative;flex:1}
.win{position:absolute;padding:5px;transition:left .55s cubic-bezier(.2,.9,.25,1.04),top .55s cubic-bezier(.2,.9,.25,1.04),width .55s cubic-bezier(.2,.9,.25,1.04),height .55s cubic-bezier(.2,.9,.25,1.04),opacity .3s,transform .55s cubic-bezier(.2,.9,.25,1.04);display:flex;flex-direction:column}
.win::before{content:"";position:absolute;inset:5px;background:rgb(9 9 7/.9);border:2px solid #4a3a16;z-index:-1;transition:border-color .2s}
.win.active::before{border-color:var(--amber)}.win.full{z-index:5}.win.full::before{background:#090907}.win.gone{opacity:0;transform:scale(.75);pointer-events:none;visibility:hidden}
header{display:flex;justify-content:space-between;align-items:center;padding:4px 6px 0 18px;font-size:14px;color:var(--amber)}
header button{width:40px;height:36px;border:0;background:linear-gradient(var(--amber),var(--amber)) center/14px 2px no-repeat,none;position:relative;cursor:pointer}header button::after{content:"";position:absolute;inset:11px 13px;border:2px solid var(--amber)}header button{background:none}
.body{flex:1;overflow:auto;padding:6px 18px 16px;font-size:15px;line-height:1.6;color:#f3ead6;scrollbar-color:#4a3a16 transparent}
.body p{margin:0;max-width:62ch;overflow-wrap:anywhere}.body p+p{margin-top:8px}.line{margin-bottom:10px}.line p+p{margin-top:0}.line b,label{color:var(--amber)}.out{color:#cfc3a6}.dim{color:#b9ad90}
form{display:flex;gap:9px}label{font-weight:700}input{flex:1;font:inherit;font-size:16px;color:#fff;background:none;border:0;outline:0;caret-color:var(--amber);padding:0}input::placeholder{color:#8f8468}
.keys{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px 14px}.keys button{font:inherit;font-size:14px;min-height:40px;padding:6px 12px;color:var(--amber);background:#241c0a;border:1px solid #4a3a16;cursor:pointer}.keys button:hover{background:var(--amber);color:var(--night)}
.big h3{font:800 clamp(22px,2.5vw,40px)/1.15 var(--mono);letter-spacing:-.04em;color:var(--amber);margin:4px 0 14px;text-wrap:balance}
.teams{display:flex;align-items:flex-end;gap:4px;height:64px;margin:6px 0 14px}.teams i{flex:1;height:26%;background:#4a3a16}.teams i:first-child{height:100%;background:var(--amber)}
@media(max-width:759px){
  .stage{height:auto;padding:0 8px}
  .screen{position:relative;height:min(88svh,680px);transform:none;border-radius:0;outline:0;padding:0}
  .bar{grid-template-columns:minmax(0,1fr)}.where,.time{display:none}.spaces{overflow-x:auto}.bar button{min-height:44px;flex:1 0 auto;padding:4px 9px}
  .win{left:0!important;top:0!important;width:100%!important;height:100%!important;padding:0;visibility:hidden;opacity:0;transform:translateX(24px)}
  .win::before{inset:0}.win.tab{visibility:visible;opacity:1;transform:none}header button{visibility:hidden}.body{font-size:16px}.big h3{font-size:28px}
}
</style>
